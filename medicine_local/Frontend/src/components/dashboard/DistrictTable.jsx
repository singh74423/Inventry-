import { useNavigate } from "react-router-dom";

function DistrictTable({ hospitals }) {

  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm">
      <h2 className="font-bold text-lg mb-4">Hospital-wise Status</h2>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b-2 border-gray-100">
              <th className="text-left text-xs font-bold text-gray-400 pb-4">Hospital</th>
              <th className="text-left text-xs font-bold text-gray-400 pb-4">Stock</th>
              <th className="text-left text-xs font-bold text-gray-400 pb-4">Low Stock</th>
              <th className="text-left text-xs font-bold text-gray-400 pb-4">Near Expiry</th>
            </tr>
          </thead>

          <tbody>
            {hospitals.map((h) => (
              <tr 
                key={h._id}
                className="border-b border-gray-100 cursor-pointer hover:bg-gray-50"
                onClick={() => navigate(`/district/hospitals/${h.districtId?._id}`)}
              >
                <td className="py-4 font-semibold text-sm text-gray-800">
                  {h.name}
                </td>

                <td className="py-4 text-xs text-gray-400">
                  {h.totalStock} units
                </td>

                <td className={`py-4 text-xs ${h.lowStock ? "text-red-500" : "text-green-500"}`}>
                  {h.lowStock ? "Yes" : "No"}
                </td>

                <td className={`py-4 text-xs ${h.nearExpiry ? "text-orange-500" : "text-green-500"}`}>
                  {h.nearExpiry ? "Yes" : "No"}
                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>
    </div>
  )
}

export default DistrictTable;