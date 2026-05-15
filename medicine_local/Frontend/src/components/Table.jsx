function Table({ columns, data, onDelete }) {

  return (

    <div className="bg-white shadow rounded-lg overflow-hidden">

      <table className="w-full">

        <thead className="bg-gray-200">

          <tr>

            {columns.map((col, index) => (

              <th
                key={index}
                className="p-3 text-left"
              >
                {col}
              </th>

            ))}

          </tr>

        </thead>

        <tbody>

          {data.map((row, i) => (

            <tr
              key={i}
              className="border-t hover:bg-gray-50"
            >

              {/* Medicine */}
              <td className="p-3">
                {row.medicine?.medicineName || "N/A"}
              </td>

              {/* Batch */}
              <td className="p-3">
                {row.batchNumber}
              </td>

              {/* Expiry */}
              <td className="p-3">
                {row.expiryDate
                  ? new Date(row.expiryDate)
                      .toLocaleDateString()
                  : "N/A"}
              </td>

              {/* Quantity */}
              <td className="p-3">
                {row.availableQty}
              </td>

              {/* Delete Button */}
              <td className="p-3">

                <button
                  onClick={() => onDelete(row._id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
                >
                  Delete
                </button>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );
}

export default Table;