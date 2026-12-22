const $ = (id) => document.getElementById(id);
const controls = ["revenue","orderValue","leadRate","prospectRate","startDate","endDate","currency","language"];
const currencySymbols = {USD:"$",EUR:"€",GBP:"£",BGN:"лв"};
const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function number(value){ return Number.isFinite(Number(value)) ? Number(value) : 0; }
function formatDate(value){
  if(!value) return "";
  const d = new Date(value+"T00:00:00");
  return `${months[d.getMonth()]} ${d.getFullYear()}`;
}
function update(){
  const revenue = Math.max(0,number($("revenue").value));
  const order = Math.max(1,number($("orderValue").value));
  const leadRate = Math.max(1,number($("leadRate").value));
  const prospectRate = Math.max(1,number($("prospectRate").value));

  // Formula 01: customers = revenue / average order value.
  const customers = Math.ceil(revenue / order);
  // Formula 02: leads = customers * 100 / lead response rate.
  const leads = Math.ceil(customers * 100 / leadRate);
  // Formula 03: prospects = leads * 100 / prospect response rate.
  const prospects = Math.ceil(leads * 100 / prospectRate);

  $("customers").textContent = customers.toLocaleString();
  $("leads").textContent = leads.toLocaleString();
  $("prospects").textContent = prospects.toLocaleString();
  $("leadRateValue").textContent = `${leadRate.toFixed(2)}%`;
  $("prospectRateValue").textContent = `${prospectRate.toFixed(2)}%`;

  const leadPct = customers ? leads / prospects * 100 : 0;
  const customerPct = customers ? customers / prospects * 100 : 0;
  $("prospectPct").textContent = "100%";
  $("leadPct").textContent = `${Math.round(leadPct)}%`;
  $("customerPct").textContent = `${Math.round(customerPct)}%`;
  $("prospectProgress").style.width = "100%";
  $("leadProgress").style.width = `${Math.min(100,leadPct)}%`;
  $("customerProgress").style.width = `${Math.min(100,customerPct)}%`;

  const symbol = currencySymbols[$("currency").value] || "$";
  document.querySelectorAll(".prefix").forEach(el => el.textContent = symbol);
  $("periodLabel").textContent = `${formatDate($("startDate").value)} — ${formatDate($("endDate").value)}`;

  drawBars(prospects,leads,customers);
}
function drawBars(prospects,leads,customers){
  const host = $("bars");
  host.innerHTML = "";
  const max = Math.max(120,Math.ceil(prospects/20)*20);
  const start = $("startDate").value ? new Date($("startDate").value+"T00:00:00") : new Date();
  const end = $("endDate").value ? new Date($("endDate").value+"T00:00:00") : new Date(start);
  let count = Math.max(1,Math.min(6,Math.round((end-start)/(1000*60*60*24*30.44))+1));
  if(end < start) count = 1;
  const labels = [];
  for(let i=0;i<count;i++){
    const d = new Date(start); d.setMonth(d.getMonth()+i);
    labels.push(`${months[d.getMonth()]} #${i+1}`);
  }
  $("yLabels").innerHTML = labels.slice().reverse().map((_,i)=>`<span>${labels.length-i}</span>`).join("");
  const distribution = labels.map((_,i)=>Math.max(1,Math.round(prospects*(0.55+i*0.45/Math.max(1,count-1))/count)));
  const total = distribution.reduce((a,b)=>a+b,0);
  distribution.forEach((value,i)=>{
    const row = document.createElement("div");
    row.className = "bar-row";
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.width = `${Math.min(100,value/max*100)}%`;
    const p = document.createElement("span"); p.className="prospect-part";
    const l = document.createElement("span"); l.className="lead-part";
    const c = document.createElement("span"); c.className="customer-part";
    const ratio = value / Math.max(1,prospects);
    p.style.width = `${Math.max(0,100-(leads/Math.max(1,prospects)*100))}%`;
    l.style.width = `${Math.max(0,(leads/Math.max(1,prospects)*100)-(customers/Math.max(1,prospects)*100))}%`;
    c.style.width = `${Math.min(100,customers/Math.max(1,prospects)*100)}%`;
    bar.append(p,l,c); row.append(bar);
    row.addEventListener("mouseenter",()=>{
      const tip=$("tooltip"); tip.innerHTML=`<strong>${labels[i]}</strong><br>Prospects: ${value.toLocaleString()}<br>Leads: ${Math.round(leads*ratio).toLocaleString()}<br>Customers: ${Math.round(customers*ratio).toLocaleString()}`;
      tip.classList.add("show");
    });
    row.addEventListener("mouseleave",()=>$("tooltip").classList.remove("show"));
    host.append(row);
  });
}
controls.forEach(id=>$(id).addEventListener("input",update));
update();
