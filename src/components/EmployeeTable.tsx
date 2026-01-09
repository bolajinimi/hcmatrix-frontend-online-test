import React, {useCallback, useMemo} from "react";
import type { Employee, Permission } from "../types";
import { hasPermission } from "../context/auth";

type Props = {
  rows: Employee[];
  permissions: Permission[];
  search: string;
  onSearchChange: (v: string) => void;
  status: "ACTIVE" | "INACTIVE" | "ALL";
  onStatusChange: (v: "ACTIVE" | "INACTIVE" | "ALL") => void;
};

const EmployeeRow = React.memo(function EmployeeRow({ e, showSalary }: { e: Employee; showSalary: boolean }) {
  return (
    <tr>
      <td>{e.name}</td>
      <td>{e.email}</td>
      <td>{e.department}</td>
      {showSalary ? <td>{typeof e.salary === "number" ? e.salary : "-"}</td> : null}
      <td>{e.status}</td>
    </tr>
  );
});

/**
 * Intentionally imperfect table component for the exercise:
 * - permission logic mixed into rendering
 * - derived computations done on every render
 * - unstable handlers/props patterns likely cause re-renders
 * - no pagination/virtualization; will struggle with 1000+ rows
 */
export function EmployeeTable(props: Props) {
  const { rows, permissions, search, onSearchChange, status, onStatusChange } = props;

  // Derived work (intentionally heavy-ish)
  const activeCount = useMemo(() => rows.filter((e) => e.status === "ACTIVE").length, [rows]);
  const inactiveCount = useMemo(() => rows.filter((e) => e.status === "INACTIVE").length, [rows]);

  const canViewSalary = useMemo(() => hasPermission(permissions, "EMPLOYEE_VIEW_SALARY"), [permissions]);

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onSearchChange(e.target.value);
    },
    [onSearchChange]
  );

  const handleStatusChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const v = e.target.value as "ACTIVE" | "INACTIVE" | "ALL";
      onStatusChange(v);
    },
    [onStatusChange]
  );
    const filteredRows = useMemo(() => {
    const q = (search || "").trim().toLowerCase();
    return rows.filter((e) => {
      if (status !== "ALL" && e.status !== status) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        (e.department || "").toLowerCase().includes(q)
      );
    });
  }, [rows, search, status]);
  
   const tableRows = useMemo(
    () =>
      rows.map((e) => (
        <EmployeeRow key={e.id} e={e} showSalary={canViewSalary} />
      )),
    [rows, canViewSalary, EmployeeRow]
  );
  return (
    <div>
      <div className="row" style={{ marginBottom: 12 }}>
        <input
          value={search}
          placeholder="Search name, email, department..."
          onChange={handleSearchChange}
          style={{ minWidth: 280 }}
        />

        <select value={status} onChange={handleStatusChange}>
          <option value="ALL">All</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>

        <span className="pill">Active: {activeCount}</span>
        <span className="pill">Inactive: {inactiveCount}</span>
        <span className="spacer" />
        <span className="muted">Rows: {rows.length}</span>
      </div>

      <div style={{ maxHeight: 520, overflow: "auto", border: "1px solid #eee", borderRadius: 10 }}>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              {canViewSalary ? <th>Salary</th> : null}
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={canViewSalary ? 5 : 4} style={{ textAlign: "center", padding: 20 }}>
                  No employees
                </td>
              </tr>
            ) : (
              tableRows
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
