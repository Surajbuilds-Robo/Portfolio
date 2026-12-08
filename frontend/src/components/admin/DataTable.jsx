export function DataTable({ columns, rows, getRowKey, renderRow }) {
  return (
    <div className="data-table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getRowKey(row)}>{renderRow(row)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
