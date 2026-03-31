import { useEffect, useRef, useState, useMemo } from "react";
import axios from "axios";
import html2canvas from "html2canvas";
import Papa from "papaparse";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { motion, AnimatePresence } from "framer-motion";
import {
LineChart, Line,
BarChart, Bar,
PieChart, Pie, Cell,
XAxis, YAxis, Tooltip, ResponsiveContainer
} from "recharts";

/* ================= CONSTANTS ================= */

const ADMIN_CODE = "159";

const COLORS = [
"#7c3aed",
"#ec4899",
"#22c55e",
"#f59e0b"
];

/* ================= AI ITEMS ================= */

const DEFAULT_AI_ITEMS = {
apple: { price: 35, unit: "piece", quantity: 50 },
banana: { price: 15, unit: "piece", quantity: 80 },
orange: { price: 25, unit: "piece", quantity: 60 },
broccoli: { price: 40, unit: "kg", quantity: 25 },
carrot: { price: 45, unit: "kg", quantity: 40 }
};

/* ================= GLOBAL GRADIENT CACHE ================= */

const gradientCache = {};

function getGradient(name) {

  if (gradientCache[name]) return gradientCache[name];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  const hue1 = Math.abs(hash % 360);
  const hue2 = (hue1 + 40) % 360;

  const gradient = {
    start: `hsl(${hue1},70%,55%)`,
    end: `hsl(${hue2},70%,45%)`,
    id: `grad-${name.replace(/\s/g,"")}`
  };

  gradientCache[name] = gradient;

  return gradient;
}

export default function AdminDashboard(){

/* ================= STATE ================= */

const [tab,setTab] = useState("items");
const [search,setSearch] = useState("");

const [items,setItems] = useState([]);
const [customers,setCustomers] = useState([]);
const [analytics,setAnalytics] = useState({
  total_sales:0,
  best_selling:[]
});

const [aiItems,setAiItems] = useState({});

const [offers,setOffers] = useState([]);
const [offerTitle,setOfferTitle] = useState("");
const [offerType,setOfferType] = useState("DISCOUNT");
const [offerValue,setOfferValue] = useState("");

const [editingBarcode,setEditingBarcode] = useState(null);

const [barcode,setBarcode] = useState("");
const [name,setName] = useState("");
const [price,setPrice] = useState("");
const [quantity,setQuantity] = useState("");

const [scanning,setScanning] = useState(false);
const videoRef = useRef(null);
const readerRef = useRef(null);

const [range,setRange] = useState("today");

const [activeCustomer,setActiveCustomer] = useState(null);

/* ================= PROMO START ================= */

const [promos, setPromos] = useState([]);
const [newPromo, setNewPromo] = useState("");
const [editingPromoId, setEditingPromoId] = useState(null);
const [editText, setEditText] = useState("");


const fetchPromos = async () => {
  const res = await axios.get("http://127.0.0.1:5000/admin/get-promos");
  setPromos(res.data);
};

useEffect(() => {
  fetchPromos();
}, []);

const addPromo = async () => {
  await axios.post("http://127.0.0.1:5000/admin/add-promo", {
    text: newPromo
  });

  setNewPromo("");
  fetchPromos();
};

const deletePromo = async (id) => {
  await axios.post("http://127.0.0.1:5000/admin/delete-promo", { id });
  fetchPromos();
};

const updatePromo = async () => {
  await axios.post("http://127.0.0.1:5000/admin/update-promo", {
    id: editingPromoId,
    text: editText
  });

  setEditingPromoId(null);
  setEditText("");
  fetchPromos();
};

/* ================= PROMO END ================= */


/* ================= FETCH DATA ================= */
const fetchAnalytics = async () => {

  try{

    let url = `http://127.0.0.1:5000/admin/analytics?code=${ADMIN_CODE}`;

    if(range.includes("month-")){

      const m = range.split("-")[1];

      url += `&range=month&month=${m}`;

    }else{

      url += `&range=${range}`;

    }

    const res = await axios.get(url);

    setAnalytics(res.data);

  }catch(e){
    console.log(e);
  }

};

useEffect(()=>{

fetchItems();
fetchCustomers();
fetchAnalytics();
fetchAIItems();

const interval = setInterval(()=>{

fetchItems();
fetchCustomers();
fetchAnalytics();

},2000);

return ()=>clearInterval(interval);

},[range]);

const fetchAIItems = async () => {

try{

const res = await axios.get(
"http://127.0.0.1:5000/admin/ai-items?code="+ADMIN_CODE
);

setAiItems(res.data);

}catch(e){}

};

const updateAIItem = async (name, price, quantity) => {

await axios.post(
"http://127.0.0.1:5000/admin/update-ai-item",
{
code: ADMIN_CODE,
name,
price,
quantity
}
);

fetchAIItems();

};



const fetchItems = async ()=>{

try{

const res = await axios.get(
"http://127.0.0.1:5000/admin/items?code="+ADMIN_CODE
);

setItems(res.data || []);

}catch(e){}

};

const fetchCustomers = async ()=>{

try{

const res = await axios.get(
"http://127.0.0.1:5000/admin/customers?code="+ADMIN_CODE
);

setCustomers(res.data || []);

}catch(e){}

};

/* ================= SEARCH ================= */

const filteredItems = useMemo(()=>{

return items.filter(i=>

`${i.name} ${i.barcode}`
.toLowerCase()
.includes(search.toLowerCase())

);

},[items,search]);

/* ================= CSV EXPORT ================= */

const exportCSV = (data, filename) => {

const csv = Papa.unparse(data)

const blob = new Blob([csv], {
type: "text/csv;charset=utf-8;"
})

const url = URL.createObjectURL(blob)

const link = document.createElement("a")
link.href = url
link.download = filename
link.click()

}

/* ================= CUSTOMER BILL EXPORT ================= */

const exportCustomerBills = () => {

let rows = [];

customers.forEach(c => {

const items = c.cart || c.items || c.products || [];

items.forEach(item => {

rows.push({
mobile: c.mobile,
date: new Date(c.date).toLocaleDateString(),
time: new Date(c.date).toLocaleTimeString(),
payment: c.payment,
product: item.name,
barcode: item.barcode,
price: item.price,
qty: item.qty,
total: item.price * item.qty
});

});

});

if(rows.length === 0){
alert("No customer data available");
return;
}

exportCSV(rows,"customer_bills.csv");

};

/* ================= BULK CSV ================= */

const uploadCSV = (file) => {

if (!file) return;

Papa.parse(file, {
header: true,
skipEmptyLines: true,

complete: async (results) => {

try {

const products = results.data.map(row => ({
barcode: row.barcode,
name: row.name,
price: Number(row.price),
quantity: Number(row.quantity)
}));

await axios.post(
"http://127.0.0.1:5000/admin/bulk-upload",
{
code: ADMIN_CODE,
products: products
}
);

fetchItems();

alert("✅ Products imported successfully");

} catch (err) {

console.error(err);
alert("❌ CSV upload failed");

}

}

});

};

/* ================= SAVE ITEM ================= */

const saveItem = async ()=>{

if(!barcode || !name || !price || !quantity){
alert("Fill all fields");
return;
}

await axios.post(
"http://127.0.0.1:5000/admin/add-item",
{
code:ADMIN_CODE,
barcode,
name,
price:Number(price),
quantity:Number(quantity)
}
);

resetForm();
fetchItems();

};

const resetForm = ()=>{

setEditingBarcode(null);
setBarcode("");
setName("");
setPrice("");
setQuantity("");

};

const editItem = (i)=>{

setEditingBarcode(i.barcode);
setBarcode(i.barcode);
setName(i.name);
setPrice(i.price);
setQuantity(i.quantity);

};

const deleteItem = async (code) => {

  try {

    const res = await axios.post(
      "http://127.0.0.1:5000/admin/delete-item",
      {
        code: ADMIN_CODE,
        barcode: code
      }
    );

    console.log("DELETE RESPONSE:", res.data);

    if (res.data.success) {
      fetchItems();
    } else {
      alert("Delete failed");
    }

  } catch (err) {
    console.error(err);
    alert("Server error");
  }

};

/* ================= BARCODE SCANNER ================= */

const startScan = async () => {

  setScanning(true);

  try {

    const reader = new BrowserMultiFormatReader();
    readerRef.current = reader;

    const devices = await BrowserMultiFormatReader.listVideoInputDevices();

    const selectedDeviceId = devices[0]?.deviceId;

    reader.decodeFromVideoDevice(
      selectedDeviceId,
      videoRef.current,
      (result, err) => {

        if (result) {

          const code = result.getText();

          setBarcode(code);

          stopScan();

        }

      }
    );

  } catch (error) {

    console.error("Camera error:", error);
    stopScan();

  }

};

const stopScan = () => {

  if (readerRef.current) {
    readerRef.current.reset();
  }

  if (videoRef.current && videoRef.current.srcObject) {
    videoRef.current.srcObject.getTracks().forEach(track => track.stop());
  }

  setScanning(false);

};

/* ================= CUSTOMER DATA ================= */

const mergedCustomers = useMemo(()=>{

const map = {};

customers.forEach(c=>{

if(!map[c.mobile]){

map[c.mobile] = {
mobile:c.mobile,
visits:0,
total:0,
history:[]
};

}

map[c.mobile].visits += 1;
map[c.mobile].total += Number(c.total);
map[c.mobile].history.push(c);

});

return Object.values(map);

},[customers]);

/* ================= ANALYTICS ================= */

const now = new Date();

const filteredSales = customers.filter(c=>{

const d = new Date(c.date);

if(range==="today")
return d.toDateString() === now.toDateString();

if(range==="week")
return (now-d) < 7*24*60*60*1000;

if(range==="month")
return (now-d) < 30*24*60*60*1000;

return true;

});

const chartData = filteredSales.map((c,i)=>({

date:c.date || i,
amount:Number(c.total)

}));

const totalSales = analytics.total_sales || 0;

const bestSelling = analytics.best_selling || [];

/* ================= CREATE GRADIENTS FOR ALL PRODUCTS ================= */

const gradientDefs = bestSelling.map(item => {
  const g = getGradient(item.item);

  return (
    <linearGradient
      key={g.id}
      id={g.id}
      x1="0"
      y1="0"
      x2="1"
      y2="1"
    >
      <stop offset="0%" stopColor={g.start}/>
      <stop offset="100%" stopColor={g.end}/>
    </linearGradient>
  );
});


bestSelling.forEach(p => getGradient(p.item));


/* PREGENERATE GRADIENTS FOR ALL ITEMS */

bestSelling.forEach(item => {
  getGradient(item.item);
});




/* ================= PRODUCT COLORS ================= */

const exportCharts = async () => {

const chartArea = document.getElementById("analytics-charts")

const canvas = await html2canvas(chartArea)

const link = document.createElement("a")

link.download = "analytics_charts.png"
link.href = canvas.toDataURL()

link.click()

}

/* ================= UI ================= */

return(

<div className="min-h-screen p-6 text-white bg-gradient-to-br from-[#0f474f] via-[#57969f] to-[#0d9165]">

<h1 className="text-4xl font-bold text-center mb-6">
NextGen Admin Control Center
</h1>

<input
value={search}
onChange={e=>setSearch(e.target.value)}
placeholder="Global Search"
className="glass w-full max-w-xl mx-auto block px-4 py-2 mb-6 rounded-xl"
/>

<div className="flex justify-center gap-3 mb-8 flex-wrap">

{[
["items","Inventory"],
["ai","AI Config"],
["analytics","Analytics"],
["users","Customers"],
["promos","Promos & Offers"]
].map(([k,label])=>(

<button
key={k}
onClick={()=>setTab(k)}
className={`payment-btn ${tab===k?"active":""}`}
>
{label}
</button>

))}

</div>

{/* ================= INVENTORY ================= */}

{tab==="items" &&(

<div className="grid md:grid-cols-2 gap-6">

<div className="glass p-6 space-y-3">

<h2 className="text-xl font-bold">
Add Product
</h2>

<input
type="file"
accept=".csv"
onChange={e=>uploadCSV(e.target.files[0])}
/>

<input
placeholder="Barcode"
value={barcode}
onChange={e=>setBarcode(e.target.value)}
/>

<button
onClick={startScan}
className="btn-scan"
>
Scan Barcode
</button>

{scanning && (
  <video
    ref={videoRef}
    className="camera"
    style={{ width: "100%", borderRadius: "10px" }}
    autoPlay
    muted
  />
)}

<input
placeholder="Product Name"
value={name}
onChange={e=>setName(e.target.value)}
/>

<input
placeholder="Price"
type="number"
value={price}
onChange={e=>setPrice(e.target.value)}
/>

<input
placeholder="Quantity"
type="number"
value={quantity}
onChange={e=>setQuantity(e.target.value)}
/>

<button
onClick={saveItem}
className="btn-primary"
>
{editingBarcode?"Update":"Save"}
</button>

</div>

<div>

{filteredItems.map(i=>(

<div key={i.barcode} className="stack-card flex justify-between">

<div>
<p>{i.name}</p>
<p>₹{i.price} | Qty {i.quantity}</p>
</div>

<div className="flex gap-2">
<button onClick={()=>editItem(i)}>Edit</button>
<button onClick={()=>deleteItem(i.barcode)}>Delete</button>
</div>

</div>

))}

</div>

</div>

)}

{tab==="ai" &&(

<div className="grid md:grid-cols-2 gap-4">

{Object.entries(aiItems).map(([key,val])=>(

<div key={key} className="glass p-4">

<p className="font-bold capitalize">{key}</p>

<label>Price</label>
<input
type="number"
value={val.price}
onChange={(e)=>
setAiItems(p=>({
...p,
[key]:{...p[key],price:Number(e.target.value)}
}))
}
/>

<label>Quantity</label>
<input
type="number"
value={val.quantity}
onChange={(e)=>
setAiItems(p=>({
...p,
[key]:{...p[key],quantity:Number(e.target.value)}
}))
}
/>

<button
className="btn-primary mt-2"
onClick={()=>updateAIItem(key,val.price,val.quantity)}
>
Update
</button>

</div>

))}

</div>

)}

{/* ================= ANALYTICS ================= */}

{tab==="analytics" &&(

<div>

<div className="flex justify-center gap-3 mb-4">

{["today","week","month"].map(r=>(

<button
key={r}
onClick={()=>setRange(r)}
className={`payment-btn ${range===r?"active":""}`}
>
{r}
</button>

))}

<select
  className="glass px-4 py-2 rounded-xl text-white bg-indigo-800 border border-indigo-400 focus:outline-none focus:ring-2 focus:ring-pink-400"
  onChange={(e)=>setRange("month-"+e.target.value)}
>
<option value="">Select Month</option>
<option value="1">January</option>
<option value="2">February</option>
<option value="3">March</option>
<option value="4">April</option>
<option value="5">May</option>
<option value="6">June</option>
<option value="7">July</option>
<option value="8">August</option>
<option value="9">September</option>
<option value="10">October</option>
<option value="11">November</option>
<option value="12">December</option>
</select>

</div>

<div className="glass p-4 mb-4">

Total Sales ₹{totalSales}

</div>

<motion.div
initial={{opacity:0,y:20}}
animate={{opacity:1,y:0}}
transition={{duration:0.5}}
></motion.div>

<div id="analytics-charts" className="grid md:grid-cols-3 gap-4">



<div className="glass p-4">

<ResponsiveContainer width="100%" height={240}>
<LineChart data={chartData}>

<defs>

<linearGradient id="salesGradient" x1="0" y1="0" x2="1" y2="1">
<stop offset="0%" stopColor="#22c55e"/>
<stop offset="100%" stopColor="#06b6d4"/>
</linearGradient>

{bestSelling.map((p)=>{

const g = getGradient(p.item);

return(
<linearGradient
key={g.id}
id={g.id}
x1="0"
y1="0"
x2="1"
y2="1"
>
<stop offset="0%" stopColor={g.start}/>
<stop offset="100%" stopColor={g.end}/>
</linearGradient>
);

})}

</defs>


<XAxis
dataKey="date"
tick={{fill:"#fff",fontSize:12}}
/>

<YAxis tick={{fill:"#fff"}}/>

<Tooltip
contentStyle={{
background:"#111827",
border:"none",
borderRadius:"8px"
}}
/>
<Line
type="monotone"
dataKey="amount"
stroke="url(#salesGradient)"
strokeWidth={3}
dot={{fill:"#fff",strokeWidth:2,r:5}}
activeDot={{r:8}}
label={{
position:"top",
fill:"#fff",
fontSize:12
}}
/>

</LineChart>

</ResponsiveContainer>

</div>

<div className="glass p-4">

<ResponsiveContainer width="100%" height={240}>

<BarChart data={bestSelling}>

<defs>

{bestSelling.map(p=>{

const g = getGradient(p.item)

return(

<linearGradient
key={g.id}
id={g.id}
x1="0"
y1="0"
x2="0"
y2="1"
>

<stop offset="0%" stopColor={g.start}/>
<stop offset="100%" stopColor={g.end}/>

</linearGradient>

)

})}

</defs>

<XAxis
dataKey="item"
tick={{fill:"#fff"}}
/>

<YAxis tick={{fill:"#fff"}}/>

<Tooltip
contentStyle={{
background:"#111827",
border:"none",
borderRadius:"8px"
}}
/>

<Bar dataKey="sold" radius={[8,8,0,0]}>

{bestSelling.map((entry,index)=> {
  const g = getGradient(entry.item);

  return (
    <Cell
      key={`cell-${index}`}
      fill={`url(#${g.id})`}
    />
  );
})}

</Bar>

</BarChart>

</ResponsiveContainer>

</div>

<div className="glass p-4">

<ResponsiveContainer width="100%" height={260}>
<PieChart>
<defs>

{bestSelling.map((p)=>{

const g = getGradient(p.item);



return(

<linearGradient
key={g.id}
id={g.id}
x1="0"
y1="0"
x2="1"
y2="1"
>

<stop offset="0%" stopColor={g.start}/>
<stop offset="100%" stopColor={g.end}/>

</linearGradient>

);

})}


</defs>





<Pie
data={bestSelling}
dataKey="sold"
nameKey="item"
outerRadius={90}
labelLine
>

{bestSelling.map((entry,index)=>{

const g = getGradient(entry.item)

return(
<Cell
key={index}
fill={`url(#${g.id})`}
/>
)

})}

</Pie>

<Tooltip/>

</PieChart>

</ResponsiveContainer>

</div>

</div>

<div className="text-center mt-6">

<button
className="btn-primary"
onClick={exportCharts}
>
Export Analytics Charts
</button>

</div>

</div>

)}

{/* ================= CUSTOMERS ================= */}

{tab==="users" && (

<motion.div initial={{opacity:0}} animate={{opacity:1}}>

{/* GRID */}

<div className="grid md:grid-cols-3 gap-4">

{mergedCustomers.map(c => (

<div
key={c.mobile}
className="glass p-4 cursor-pointer"
onClick={()=>setActiveCustomer(
activeCustomer?.mobile === c.mobile ? null : c
)}
>

<p className="font-bold text-lg">📱 {c.mobile}</p>
<p>Visits : {c.visits}</p>
<p>Total Spent : ₹{c.total}</p>

</div>

))}

</div>

{/* EXPORT */}

<div className="text-center mt-6">

<button
className="btn-primary"
onClick={exportCustomerBills}
>
Export Customer Data CSV
</button>

</div>

</motion.div>

)}

{tab === "promos" && (
  <div className="glass p-6 rounded-xl">

    <h2 className="text-2xl font-bold mb-4">
      📢 Promo Management
    </h2>

    {/* ADD PROMO */}
    <div className="flex gap-2 mb-4">
      <input
        value={newPromo}
        onChange={(e) => setNewPromo(e.target.value)}
        placeholder="Enter promo message..."
        className="glass px-3 py-2 text-black flex-1"
      />

      <button
        onClick={addPromo}
        className="bg-green-500 px-4 py-2 rounded"
      >
        Add
      </button>
    </div>

    {/* PROMO LIST */}
    <div className="space-y-3">

      {promos.length === 0 && (
        <p className="text-gray-300">No promos added</p>
      )}

      {promos.map(p => (

  <div
    key={p.id}
    className="flex justify-between items-center glass p-3 rounded"
  >

    {/* EDIT MODE */}
    {editingPromoId === p.id ? (
      <>
        <input
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          className="glass px-3 py-1 text-black flex-1"
        />

        <button
          onClick={updatePromo}
          className="bg-blue-500 px-3 py-1 rounded"
        >
          Save
        </button>

        <button
          onClick={() => setEditingPromoId(null)}
          className="bg-gray-500 px-3 py-1 rounded"
        >
          Cancel
        </button>
      </>
    ) : (
      <>
        <span>{p.text}</span>

        <div className="flex gap-2">

          {/* 🔥 EDIT BUTTON */}
          <button
            onClick={() => {
              setEditingPromoId(p.id);
              setEditText(p.text);
            }}
            className="bg-yellow-500 px-3 py-1 rounded"
          >
            Edit
          </button>

          <button
            onClick={() => deletePromo(p.id)}
            className="bg-red-500 px-3 py-1 rounded"
          >
            Delete
          </button>

        </div>
      </>
    )}

  </div>

))}
    </div>

  </div>
)}





{/* ================= CUSTOMER BILL DETAILS ================= */}

<AnimatePresence>

{activeCustomer && (

<motion.div
initial={{opacity:0}}
animate={{opacity:1}}
className="fixed inset-0 bg-black/70 flex justify-center items-center z-50"
>

<div className="glass p-6 max-w-xl w-full max-h-[80vh] overflow-y-auto">

<h3 className="text-xl font-bold mb-4">

Customer : {activeCustomer.mobile}

</h3>

{/* BILL LIST */}

{activeCustomer.history.map((bill,i)=>{

const subtotal = Number(bill.total || 0)
const discount = subtotal * 0.05
const taxableAmount = subtotal - discount
const cgst = taxableAmount * 0.005
const sgst = taxableAmount * 0.005
const grandTotal = taxableAmount + cgst + sgst

return(

<details key={i} className="mb-3 border-b pb-2">

<summary className="cursor-pointer font-semibold">

🧾 Bill #{bill.billNo || i+1}
| ₹{grandTotal.toFixed(2)}
| {new Date(bill.date).toLocaleDateString()}
| {new Date(bill.date).toLocaleTimeString()}

</summary>

<div className="mt-2 ml-3 text-sm">

{/* ITEMS */}

{(bill.cart || bill.items || bill.products || []).map((p,idx)=>(
<div key={idx} className="flex justify-between border-b py-1">

<div>
<b>{p.name}</b>
<p className="text-xs opacity-70">
Barcode : {p.barcode || "N/A"}
</p>
<p className="text-xs">
Price : ₹{p.price}
</p>
</div>

<div className="text-right">
Qty : {p.qty}
<br/>
<b>₹{(p.price * p.qty).toFixed(2)}</b>
</div>

</div>
))}

{/* BILL BREAKDOWN */}

<div className="mt-2 text-right">

<p>Subtotal : ₹{subtotal.toFixed(2)}</p>
<p>Discount : ₹{discount.toFixed(2)}</p>
<p>CGST : ₹{cgst.toFixed(2)}</p>
<p>SGST : ₹{sgst.toFixed(2)}</p>

<p className="font-bold text-lg">
Total : ₹{grandTotal.toFixed(2)}
</p>

<p>Payment : {bill.payment}</p>

</div>

</div>

</details>

)

})}

<button
onClick={()=>setActiveCustomer(null)}
className="btn-danger w-full mt-4"
>

Close

</button>

</div>

</motion.div>

)}

</AnimatePresence>

</div>

);

}

