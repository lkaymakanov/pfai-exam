const $ = (id) => document.getElementById(id);
const controls = ["revenue","orderValue","leadRate","prospectRate","startDate","endDate","currency"];
const currencySymbols = {USD:"$",EUR:"€",GBP:"£",BGN:"лв"};

const translations = {
  en: {
    pageTitle:"LeadPredictor — Campaign Calculator", liveCalculation:"Live calculation",
    language:"Language", currency:"Currency", usd:"US Dollar", eur:"Euro", gbp:"British Pound", bgn:"Bulgarian Lev",
    campaignStart:"Campaign Start", campaignEnd:"Campaign End", totalRevenue:"Total Revenue", avgOrderValue:"Avg. Order Value",
    autoUpdate:"Your forecast updates automatically", campaignForecast:"CAMPAIGN FORECAST", acquisitionFunnel:"Acquisition funnel",
    months:"Months", prospects:"Prospects", leads:"Leads", customers:"Customers",
    leadResponseRate:"Lead Response Rate", prospectResponseRate:"Prospect Response Rate",
    forecastNote:"Forecast based on your revenue target, average order value and response rates.",
    footerTagline:"PLAN SMARTER. GROW FASTER.", people:"people", tooltipProspects:"Prospects", tooltipLeads:"Leads", tooltipCustomers:"Customers"
  },
  bg: {
    pageTitle:"LeadPredictor — Калкулатор за кампании", liveCalculation:"Изчисление в реално време",
    language:"Език", currency:"Валута", usd:"Щатски долар", eur:"Евро", gbp:"Британска лира", bgn:"Български лев",
    campaignStart:"Начало на кампанията", campaignEnd:"Край на кампанията", totalRevenue:"Целеви оборот", avgOrderValue:"Средна стойност на поръчка",
    autoUpdate:"Прогнозата се обновява автоматично", campaignForecast:"ПРОГНОЗА ЗА КАМПАНИЯТА", acquisitionFunnel:"Фуния за привличане на клиенти",
    months:"Месеци", prospects:"Контакти", leads:"Потенциални клиенти", customers:"Клиенти",
    leadResponseRate:"Процент на отговор от потенциални клиенти", prospectResponseRate:"Процент на отговор от контакти",
    forecastNote:"Прогнозата се базира на целевия оборот, средната стойност на поръчката и процентите на отговор.",
    footerTagline:"ПЛАНИРАЙ ПО-ДОБРЕ. РАСТИ ПО-БЪРЗО.", people:"души", tooltipProspects:"Контакти", tooltipLeads:"Потенциални клиенти", tooltipCustomers:"Клиенти"
  },
  es: {
    pageTitle:"LeadPredictor — Calculadora de campañas", liveCalculation:"Cálculo en tiempo real",
    language:"Idioma", currency:"Moneda", usd:"Dólar estadounidense", eur:"Euro", gbp:"Libra esterlina", bgn:"Lev búlgaro",
    campaignStart:"Inicio de campaña", campaignEnd:"Fin de campaña", totalRevenue:"Ingresos objetivo", avgOrderValue:"Valor medio del pedido",
    autoUpdate:"Tu previsión se actualiza automáticamente", campaignForecast:"PREVISIÓN DE CAMPAÑA", acquisitionFunnel:"Embudo de captación",
    months:"Meses", prospects:"Contactos", leads:"Clientes potenciales", customers:"Clientes",
    leadResponseRate:"Tasa de respuesta de clientes potenciales", prospectResponseRate:"Tasa de respuesta de contactos",
    forecastNote:"Previsión basada en tus ingresos objetivo, el valor medio del pedido y las tasas de respuesta.",
    footerTagline:"PLANIFICA MEJOR. CRECE MÁS RÁPIDO.", people:"personas", tooltipProspects:"Contactos", tooltipLeads:"Clientes potenciales", tooltipCustomers:"Clientes"
  }
};

function number(value){ return Number.isFinite(Number(value)) ? Number(value) : 0; }
function t(key){ return translations[$("language").value]?.[key] || translations.en[key] || key; }
function applyLanguage(){
  const lang = $("language").value;
  const flagCode = lang === "bg" ? "bg" : lang === "es" ? "es" : "us";
  $("languageFlag").innerHTML = `<img src="https://flagcdn.com/${flagCode}.svg"
       width="16" height="16" alt="${flagCode.toUpperCase()} flag">`;
  //$("languageFlag").textContent = lang === "bg" ? "🇧🇬" : "🇺🇸";
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if(translations[lang][key]) el.textContent = translations[lang][key];
  });
  document.title = t("pageTitle");
  update();
}
function formatDate(value){
  if(!value) return "";
  const d = new Date(value+"T00:00:00");
  const locale = {en:"en-US", bg:"bg-BG", es:"es-ES"}[$("language").value] || "en-US";
  return new Intl.DateTimeFormat(locale,{month:"short",year:"numeric"}).format(d);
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
  const locale = {en:"en-US", bg:"bg-BG", es:"es-ES"}[$("language").value] || "en-US";
  for(let i=0;i<count;i++){ const d = new Date(start); d.setMonth(d.getMonth()+i); labels.push(`${new Intl.DateTimeFormat(locale,{month:"short"}).format(d)} #${i+1}`); }
  const distribution = labels.map((_,i)=>Math.max(1,Math.round(prospects*(0.55+i*0.45/Math.max(1,count-1))/count)));
  distribution.forEach((value,i)=>{
    const row = document.createElement("div"); row.className = "bar-row";
    const bar = document.createElement("div"); bar.className = "bar";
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
      const tip=$("tooltip");
      tip.innerHTML=`<strong>${labels[i]}</strong><br>${t("tooltipProspects")}: ${value.toLocaleString()}<br>${t("tooltipLeads")}: ${Math.round(leads*ratio).toLocaleString()}<br>${t("tooltipCustomers")}: ${Math.round(customers*ratio).toLocaleString()}`;
      tip.classList.add("show");
    });
    row.addEventListener("mouseleave",()=>$("tooltip").classList.remove("show"));
    host.append(row);
  });
}
controls.forEach(id=>$(id).addEventListener("input",update));
$("language").addEventListener("change",applyLanguage);
applyLanguage();
