import { useState } from "react"
import Sidebar from "../components/Sidebar"
import Header from "../components/Header"
import Table from "../components/Table"
import Modal from "../components/Modal"
import TransferForm from "../components/TransferForm"

function Transfer(){

const columns = [
"Medicine",
"Batch",
"Quantity",
"From Hospital",
"To Hospital",
"Status"
]

const [data,setData] = useState([

["Paracetamol","B101","100","Hospital A","Hospital B","Pending"],
["Amoxicillin","B202","50","Hospital C","Hospital D","Approved"]

])

const [open,setOpen] = useState(false)

const addTransfer = (transfer)=>{

setData([...data,transfer])
setOpen(false)

}

return(

<div className="flex">

<Sidebar/>

<div className="flex-1 bg-gray-100 min-h-screen">

<Header/>

<div className="p-6">

<h2 className="text-2xl font-bold mb-6">
Transfer Requests
</h2>

<div className="flex justify-end mb-4">

<button
className="bg-blue-700 text-white px-4 py-2 rounded hover:bg-blue-800"
onClick={()=>setOpen(true)}
>
New Transfer
</button>

</div>

<Table columns={columns} data={data} />

{/* Modal */}

<Modal isOpen={open} onClose={()=>setOpen(false)}>

<TransferForm onAdd={addTransfer} />

</Modal>

</div>

</div>

</div>

)

}

export default Transfer