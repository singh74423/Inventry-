function CommonDashboard({ data }) {
  return (
    <div className="grid grid-cols-3 gap-6">

      <div className="bg-blue-500 text-white p-5 rounded-xl">
        Total: {data.total || 0}
      </div>

      <div className="bg-green-500 text-white p-5 rounded-xl">
        Stock: {data.stock || 0}
      </div>

      <div className="bg-orange-500 text-white p-5 rounded-xl">
        Near Expiry: {data.nearExpiry || 0}
      </div>

      <div className="bg-purple-500 text-white p-5 rounded-xl">
        Pending: {data.pending || 0}
      </div>

      <div className="bg-yellow-500 text-white p-5 rounded-xl">
        Low Stock: {data.lowStock || 0}
      </div>

      <div className="bg-red-500 text-white p-5 rounded-xl">
        Out of Stock: {data.outOfStock || 0}
      </div>

    </div>
  )
}

export default CommonDashboard