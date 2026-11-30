import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataTable, Pill, type DataTableColumn } from "../../src/react";

interface Run {
  id: string;
  name: string;
  wells: number;
  status: "pass" | "fail";
  note: string;
}

const RUNS: Run[] = [
  { id: "r1", name: "Run042", wells: 96, status: "fail", note: "Control check failed on plate 2" },
  { id: "r2", name: "Run043", wells: 0, status: "pass", note: "" },
  { id: "r3", name: "Run044", wells: 384, status: "pass", note: "" },
];

const COLUMNS: DataTableColumn<Run>[] = [
  { key: "name", label: "Run", sortable: true },
  { key: "wells", label: "Wells", sortable: true, align: "end" },
  { key: "status", label: "Status", cell: (run) => <Pill tone={run.status === "pass" ? "success" : "danger"}>{run.status}</Pill> },
  { key: "note", label: "Note", wrap: true },
];

const rows = () => within(screen.getAllByRole("rowgroup")[1]).getAllByRole("row");

describe("DataTable", () => {
  it("fades the side that has more columns to scroll to", () => {
    const { container } = render(<DataTable label="Runs" columns={COLUMNS} rows={RUNS} getRowKey={(r) => r.id} />);
    const box = container.querySelector(".app-table-scroll") as HTMLDivElement;
    expect(box).not.toHaveClass("app-table-scroll--more-end");
    Object.defineProperty(box, "clientWidth", { configurable: true, value: 300 });
    Object.defineProperty(box, "scrollWidth", { configurable: true, value: 900 });
    act(() => box.dispatchEvent(new Event("scroll")));
    expect(box).toHaveClass("app-table-scroll--more-end");
    expect(box).not.toHaveClass("app-table-scroll--more-start");
    box.scrollLeft = 600;
    act(() => box.dispatchEvent(new Event("scroll")));
    expect(box).toHaveClass("app-table-scroll--more-start");
    expect(box).not.toHaveClass("app-table-scroll--more-end");
  });

  it("renders a labelled table with a header row and one row per item", () => {
    render(<DataTable label="Runs" columns={COLUMNS} rows={RUNS} getRowKey={(r) => r.id} />);
    const table = screen.getByRole("table", { name: "Runs" });
    expect(within(table).getAllByRole("columnheader").map((th) => th.textContent)).toEqual(["Run", "Wells", "Status", "Note"]);
    expect(rows()).toHaveLength(3);
  });

  it("shows a cell's value by default, including zero, and uses a column's renderer when given", () => {
    render(<DataTable label="Runs" columns={COLUMNS} rows={RUNS} getRowKey={(r) => r.id} />);
    const second = within(rows()[1]).getAllByRole("cell");
    expect(second[1]).toHaveTextContent("0");
    expect(within(rows()[0]).getByText("fail")).toHaveClass("app-pill", "app-tone-danger");
  });

  it("marks end-aligned and wrapping columns", () => {
    render(<DataTable label="Runs" columns={COLUMNS} rows={RUNS} getRowKey={(r) => r.id} />);
    const cells = within(rows()[0]).getAllByRole("cell");
    expect(cells[1]).toHaveClass("app-table__cell--end");
    expect(cells[3]).toHaveClass("app-table__cell--wrap");
    expect(screen.getByRole("columnheader", { name: "Wells" })).toHaveClass("app-table__cell--end");
  });

  it("shows the empty message across all columns when there are no rows", () => {
    render(<DataTable label="Runs" columns={COLUMNS} rows={[]} getRowKey={(r) => r.id} empty="No runs yet." />);
    const cell = screen.getByRole("cell", { name: "No runs yet." });
    expect(cell).toHaveAttribute("colspan", "4");
  });

  it("applies the density", () => {
    render(<DataTable label="Runs" columns={COLUMNS} rows={RUNS} getRowKey={(r) => r.id} density="compact" />);
    expect(screen.getByRole("table")).toHaveClass("app-table", "app-table--compact");
  });
});

describe("DataTable sorting", () => {
  it("shows the sort on the header and reports clicks; it does not reorder rows itself", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DataTable
        label="Runs"
        columns={COLUMNS}
        rows={RUNS}
        getRowKey={(r) => r.id}
        sort={{ column: "name", direction: "ascending", onChange }}
      />,
    );
    expect(screen.getByRole("columnheader", { name: /Run/ })).toHaveAttribute("aria-sort", "ascending");
    expect(screen.getByRole("columnheader", { name: "Wells" })).not.toHaveAttribute("aria-sort");
    expect(within(screen.getByRole("columnheader", { name: "Status" })).queryByRole("button")).toBeNull();

    await user.click(screen.getByRole("button", { name: /Run/ }));
    expect(onChange).toHaveBeenLastCalledWith("name", "descending");
    await user.click(screen.getByRole("button", { name: "Wells" }));
    expect(onChange).toHaveBeenLastCalledWith("wells", "ascending");
    expect(within(rows()[0]).getAllByRole("cell")[0]).toHaveTextContent("Run042");
  });
});

describe("DataTable sortable headers", () => {
  it("sorts once from a click anywhere in the header cell, on its button, or Enter on the button", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DataTable
        label="Runs"
        columns={COLUMNS}
        rows={RUNS}
        getRowKey={(r) => r.id}
        sort={{ column: null, direction: "ascending", onChange }}
      />,
    );
    const header = screen.getByRole("columnheader", { name: "Wells" });
    expect(header).toHaveClass("app-table__cell--sortable");
    await user.click(header);
    expect(onChange).toHaveBeenCalledTimes(1);
    await user.click(within(header).getByRole("button"));
    expect(onChange).toHaveBeenCalledTimes(2);
    within(header).getByRole("button").focus();
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledTimes(3);
    expect(onChange).toHaveBeenLastCalledWith("wells", "ascending");
    await user.click(screen.getByRole("columnheader", { name: "Status" }));
    expect(onChange).toHaveBeenCalledTimes(3);
  });
});

describe("DataTable clickable rows", () => {
  function setup() {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    const onDelete = vi.fn();
    const columns: DataTableColumn<Run>[] = [
      ...COLUMNS.slice(0, 2),
      {
        key: "actions",
        label: "Actions",
        cell: (run) => (
          <button type="button" onClick={() => onDelete(run.id)}>
            Delete {run.name}
          </button>
        ),
      },
    ];
    render(<DataTable label="Runs" columns={columns} rows={RUNS} getRowKey={(r) => r.id} onRowClick={onRowClick} />);
    return { user, onRowClick, onDelete };
  }

  it("calls onRowClick when a row is clicked", async () => {
    const { user, onRowClick } = setup();
    await user.click(within(rows()[1]).getByText("Run043"));
    expect(onRowClick).toHaveBeenCalledWith(RUNS[1]);
  });

  it("does not open the row when a control inside it is used", async () => {
    const { user, onRowClick, onDelete } = setup();
    await user.click(screen.getByRole("button", { name: "Delete Run042" }));
    expect(onDelete).toHaveBeenCalledWith("r1");
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it("puts one row in the Tab order and moves between rows with the arrow keys, Home and End", async () => {
    const { user, onRowClick } = setup();
    await user.tab();
    expect(rows()[0]).toHaveFocus();
    expect(rows()[1]).toHaveAttribute("tabindex", "-1");

    await user.keyboard("{ArrowDown}");
    expect(rows()[1]).toHaveFocus();
    await user.keyboard("{End}");
    expect(rows()[2]).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(rows()[2]).toHaveFocus();
    await user.keyboard("{Home}{ArrowUp}");
    expect(rows()[0]).toHaveFocus();

    await user.keyboard("{ArrowDown}{Enter}");
    expect(onRowClick).toHaveBeenLastCalledWith(RUNS[1]);
    await user.keyboard(" ");
    expect(onRowClick).toHaveBeenCalledTimes(2);
  });

  it("leaves rows out of the Tab order when they are not clickable", () => {
    render(<DataTable label="Runs" columns={COLUMNS} rows={RUNS} getRowKey={(r) => r.id} />);
    expect(rows()[0]).not.toHaveAttribute("tabindex");
  });
});

describe("DataTable row options", () => {
  it("marks the selected row as current", () => {
    render(<DataTable label="Runs" columns={COLUMNS} rows={RUNS} getRowKey={(r) => r.id} selectedRowKey="r2" />);
    expect(rows()[1]).toHaveAttribute("aria-current", "true");
    expect(rows()[1]).toHaveClass("app-table__row--selected");
    expect(rows()[0]).not.toHaveAttribute("aria-current");
  });

  it("tints a row with a tone, and adds the caller's row classes", () => {
    render(
      <DataTable
        label="Runs"
        columns={COLUMNS}
        rows={RUNS}
        getRowKey={(r) => r.id}
        getRowTone={(r) => (r.status === "fail" ? "danger" : undefined)}
        getRowClassName={(r) => (r.wells === 0 ? "is-empty" : undefined)}
      />,
    );
    expect(rows()[0]).toHaveClass("app-table__row--toned", "app-tone-danger");
    expect(rows()[2]).not.toHaveClass("app-table__row--toned");
    expect(rows()[1]).toHaveClass("is-empty");
  });

  it("names rows with getRowAriaLabel", () => {
    render(<DataTable label="Runs" columns={COLUMNS} rows={RUNS} getRowKey={(r) => r.id} getRowAriaLabel={(r) => `Run ${r.name}`} />);
    expect(screen.getByRole("row", { name: "Run Run043" })).toBe(rows()[1]);
  });
});

