/* HOSPITAL MANAGEMENT SYSTEM - ADMIN FRONTEND
   Uses the Node/Express API in backend/server.js.
*/
const API_BASE = "https://hospital-management-backend-6sir.onrender.com/api";
const state = { patients: [], doctors: [], appointments: [], bills: [] };
const formConfig = {
  patientForm: { collection: "patients", container: "patientFormContainer" },
  doctorForm: { collection: "doctors", container: "doctorFormContainer" },
  appointmentForm: { collection: "appointments", container: "appointmentFormContainer" },
  billingForm: { collection: "bills", container: "billingFormContainer" }
};

const $ = (selector, root=document) => root.querySelector(selector);
const byId = id => document.getElementById(id);
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const money = value => new Intl.NumberFormat("en-IN", {style:"currency",currency:"INR",maximumFractionDigits:2}).format(Number(value)||0);
const dateOnly = value => value ? String(value).slice(0,10) : "—";
const timeOnly = value => value ? String(value).slice(0,5) : "—";
const idOf = (collection, item) => item[({patients:"patient_id",doctors:"doctor_id",appointments:"appointment_id",bills:"bill_id"})[collection]];

 document.addEventListener("DOMContentLoaded", init);

async function init() {
  setupNavigation();
  setupFormButtons();
  setupForms();
  setupSearch();
  setupTableActions();
  setupReportButtons();
  setDefaultDates();
  try { await loadAllData(); }
  catch (error) { showMessage(`Could not load hospital records: ${error.message}. Check that MySQL and the backend server are running.`, true); }
}

async function api(endpoint, options={}) {
  const response = await fetch(API_BASE + endpoint, {
    ...options,
    headers: { "Content-Type":"application/json", ...(options.headers||{}) }
  });
  const raw = await response.text();
  let data={};
  if (raw) { try { data=JSON.parse(raw); } catch { data={message:raw}; } }
  if (!response.ok) throw new Error(data.message || data.error || `Request failed (${response.status})`);
  return data;
}

async function loadAllData() {
  const [p,d,a,b] = await Promise.all([
    api("/patients"), api("/doctors"), api("/appointments"), api("/bills")
  ]);
  state.patients = p.data || p;
  state.doctors = d.data || d;
  state.appointments = a.data || a;
  state.bills = b.data || b;
  renderAll();
}

function setupNavigation() {
  document.querySelectorAll(".nav-link").forEach(link => link.addEventListener("click", event => {
    event.preventDefault(); showSection(link.dataset.section);
  }));
  document.querySelectorAll("[data-open-form]").forEach(button => button.addEventListener("click", () => {
    showSection(button.dataset.section); openForm(button.dataset.openForm);
  }));
  const hash = location.hash.replace("#", "");
  if (hash && byId(hash)?.classList.contains("content-section")) showSection(hash);
}

function showSection(id) {
  document.querySelectorAll(".content-section").forEach(section => section.classList.toggle("active", section.id===id));
  document.querySelectorAll(".nav-link").forEach(link => {
    const active=link.dataset.section===id;
    link.classList.toggle("active",active);
    if(active) link.setAttribute("aria-current","page"); else link.removeAttribute("aria-current");
  });
  history.replaceState(null,"",`#${id}`);
  if (id==="reports") loadReports().catch(e=>showMessage(e.message,true));
}

function setupFormButtons() {
  const buttons={addPatientBtn:"patientFormContainer",addDoctorBtn:"doctorFormContainer",addAppointmentBtn:"appointmentFormContainer",addBillBtn:"billingFormContainer"};
  Object.entries(buttons).forEach(([buttonId,formId])=>byId(buttonId)?.addEventListener("click",()=>openForm(formId)));
  document.querySelectorAll("[data-form]").forEach(button=>button.addEventListener("click",()=>closeForm(button.dataset.form)));
}
function openForm(containerId) {
  document.querySelectorAll(".form-container").forEach(el=>el.hidden=el.id!==containerId);
  updateDropdowns(); setDefaultDates();
  const container=byId(containerId); if(container){container.scrollIntoView({behavior:"smooth",block:"start"}); $("input,select,textarea",container)?.focus();}
}
function closeForm(containerId) { const box=byId(containerId); if(!box)return; box.hidden=true; $("form",box)?.reset(); setDefaultDates(); }
function setDefaultDates() {
  const today=new Date(); const localDate=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
  const appointmentDate=$('[name="appointment_date"]'); const billDate=$('[name="bill_date"]');
  if(appointmentDate && !appointmentDate.value) appointmentDate.value=localDate;
  if(billDate && !billDate.value) billDate.value=localDate;
}

function setupForms() {
  Object.entries(formConfig).forEach(([formId,config])=>byId(formId)?.addEventListener("submit",async event=>{
    event.preventDefault(); const form=event.currentTarget; if(!form.reportValidity())return;
    const button=$("button[type=submit]",form); if(button)button.disabled=true;
    try {
      const record=Object.fromEntries(new FormData(form).entries());
      if(config.collection==="patients") record.age=Number(record.age);
      if(config.collection==="doctors") record.consultation_fee=Number(record.consultation_fee);
      if(config.collection==="bills") record.amount=Number(record.amount);
      validateRecord(config.collection,record);
      await api(`/${config.collection}`,{method:"POST",body:JSON.stringify(record)});
      closeForm(config.container); await loadAllData(); showMessage("Record saved successfully.");
    } catch(error){showMessage(error.message,true);} finally {if(button)button.disabled=false;}
  }));
}
function validateRecord(type,r) {
  if(type==="patients" && (!r.name?.trim() || !Number.isInteger(r.age)||r.age<1||r.age>125||!r.phone?.trim())) throw new Error("Enter a name, valid age and phone number.");
  if(type==="doctors" && (!r.name?.trim()||!r.specialization?.trim()||!r.phone?.trim()||!Number.isFinite(r.consultation_fee)||r.consultation_fee<0)) throw new Error("Enter valid doctor details and a non-negative consultation fee.");
  if(type==="appointments" && (!state.patients.some(x=>String(x.patient_id)===String(r.patient_id))||!state.doctors.some(x=>String(x.doctor_id)===String(r.doctor_id)))) throw new Error("Select an existing patient and doctor.");
  if(type==="bills") { const appt=state.appointments.find(x=>String(x.appointment_id)===String(r.appointment_id)); if(!appt||String(appt.patient_id)!==String(r.patient_id)) throw new Error("Choose an appointment belonging to the selected patient."); if(!Number.isFinite(r.amount)||r.amount<=0) throw new Error("Bill amount must be greater than zero."); }
}

function setupSearch() {
  const pairs=[["patientSearch","patientTableBody"],["doctorSearch","doctorTableBody"],["appointmentSearch","appointmentTableBody"],["billingSearch","billingTableBody"]];
  pairs.forEach(([inputId,bodyId])=>byId(inputId)?.addEventListener("input",()=>filterRows(inputId,bodyId)));
}
function filterRows(inputId,bodyId) {
  const query=(byId(inputId)?.value||"").trim().toLowerCase();
  $("#"+bodyId)?.querySelectorAll("tr").forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(query));
}
function reapplySearches(){[["patientSearch","patientTableBody"],["doctorSearch","doctorTableBody"],["appointmentSearch","appointmentTableBody"],["billingSearch","billingTableBody"]].forEach(([a,b])=>filterRows(a,b));}

function renderAll(){renderDashboard();renderPatients();renderDoctors();renderAppointments();renderBills();updateDropdowns();reapplySearches();}
function renderDashboard(){
  const today=new Date(); const todayText=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
  const todayAppointments=state.appointments.filter(a=>dateOnly(a.appointment_date)===todayText);
  setText("totalPatients",state.patients.length); setText("totalDoctors",state.doctors.length);
  setText("todayAppointments",todayAppointments.length); setText("pendingAppointments",state.appointments.filter(a=>a.status==="Scheduled").length);
  const todayBody=byId("todayAppointmentsBody"); if(todayBody){todayBody.replaceChildren(); if(!todayAppointments.length)emptyRow(todayBody,5,"No appointments scheduled for today."); else [...todayAppointments].sort((a,b)=>timeOnly(a.appointment_time).localeCompare(timeOnly(b.appointment_time))).forEach(a=>{
    const row=document.createElement("tr"); addCell(row,a.appointment_id); addCell(row,patientName(a.patient_id)); addCell(row,doctorName(a.doctor_id)); addCell(row,timeOnly(a.appointment_time)); addCell(row,a.status); todayBody.append(row);
  });}
  const recent=byId("recentPatientsBody"); if(recent){recent.replaceChildren(); const list=[...state.patients].sort((a,b)=>b.patient_id-a.patient_id).slice(0,5); if(!list.length)emptyRow(recent,5,"No patient registrations available."); else list.forEach(p=>{const row=document.createElement("tr");[p.patient_id,p.name,p.age,p.gender,p.phone].forEach(v=>addCell(row,v));recent.append(row);});}
  const docBody=byId("doctorScheduleBody"); if(docBody){docBody.replaceChildren(); if(!state.doctors.length)emptyRow(docBody,5,"No doctor records available."); else state.doctors.forEach(d=>{const count=todayAppointments.filter(a=>String(a.doctor_id)===String(d.doctor_id)).length;const row=document.createElement("tr");[d.doctor_id,d.name,d.specialization,count,count?"Appointments scheduled":"No appointments today"].forEach(v=>addCell(row,v));docBody.append(row);});}
  const alerts=byId("adminAlerts"); if(alerts){const pendingBills=state.bills.filter(b=>b.payment_status==="Pending");const scheduled=state.appointments.filter(a=>a.status==="Scheduled");alerts.innerHTML=`<p><strong>${pendingBills.length}</strong> bill(s) awaiting payment.</p><p><strong>${scheduled.length}</strong> appointment(s) currently scheduled.</p>`;}
}
function renderPatients(){const body=byId("patientTableBody");if(!body)return;body.replaceChildren();if(!state.patients.length)return emptyRow(body,7,"No patient records available.");state.patients.forEach(p=>{const row=document.createElement("tr");[p.patient_id,p.name,p.age,p.gender,p.phone,p.address||"—"].forEach(v=>addCell(row,v));addActions(row,"patients",p.patient_id);body.append(row);});}
function renderDoctors(){const body=byId("doctorTableBody");if(!body)return;body.replaceChildren();if(!state.doctors.length)return emptyRow(body,6,"No doctor records available.");state.doctors.forEach(d=>{const row=document.createElement("tr");[d.doctor_id,d.name,d.specialization,d.phone,money(d.consultation_fee)].forEach(v=>addCell(row,v));addActions(row,"doctors",d.doctor_id);body.append(row);});}
function renderAppointments(){const body=byId("appointmentTableBody");if(!body)return;body.replaceChildren();if(!state.appointments.length)return emptyRow(body,7,"No appointment records available.");state.appointments.forEach(a=>{const row=document.createElement("tr");[a.appointment_id,patientName(a.patient_id),doctorName(a.doctor_id),dateOnly(a.appointment_date),timeOnly(a.appointment_time)].forEach(v=>addCell(row,v));const statusCell=document.createElement("td");statusCell.append(makeStatusSelect(a.status,["Scheduled","Completed","Cancelled"],async value=>{await api(`/appointments/${a.appointment_id}`,{method:"PATCH",body:JSON.stringify({status:value})});await loadAllData();showMessage("Appointment status updated.");}));row.append(statusCell);addActions(row,"appointments",a.appointment_id);body.append(row);});}
function renderBills(){const body=byId("billingTableBody");if(!body)return;body.replaceChildren();if(!state.bills.length)return emptyRow(body,7,"No billing records available.");state.bills.forEach(b=>{const row=document.createElement("tr");[b.bill_id,patientName(b.patient_id),b.appointment_id,money(b.amount),dateOnly(b.bill_date)].forEach(v=>addCell(row,v));const status=document.createElement("td");status.append(makeStatusSelect(b.payment_status,["Pending","Paid"],async value=>{await api(`/bills/${b.bill_id}`,{method:"PATCH",body:JSON.stringify({payment_status:value})});await loadAllData();showMessage("Payment status updated.");}));row.append(status);addActions(row,"bills",b.bill_id);body.append(row);});}
function addActions(row,collection,id){const cell=document.createElement("td");cell.className="table-actions";const edit=document.createElement("button");edit.type="button";edit.className="table-action-btn";edit.textContent="Edit";edit.addEventListener("click",()=>editRecord(collection,id));const del=document.createElement("button");del.type="button";del.className="table-action-btn danger";del.textContent="Delete";del.addEventListener("click",()=>deleteRecord(collection,id));cell.append(edit,del);row.append(cell);}
function makeStatusSelect(current,options,onChange){const select=document.createElement("select");select.className="status-select";options.forEach(v=>{const option=document.createElement("option");option.value=v;option.textContent=v;option.selected=v===current;select.append(option);});select.addEventListener("change",async()=>{select.disabled=true;try{await onChange(select.value);}catch(e){showMessage(e.message,true);select.value=current;}finally{select.disabled=false;}});return select;}
async function editRecord(collection,id){const key=({patients:"patient_id",doctors:"doctor_id",appointments:"appointment_id",bills:"bill_id"})[collection];const item=state[collection].find(x=>String(x[key])===String(id));if(!item)return;let changes={};
  if(collection==="patients"){const name=prompt("Patient name:",item.name);if(name===null)return;const age=prompt("Age:",item.age);if(age===null)return;const gender=prompt("Gender (Male/Female/Other):",item.gender);if(gender===null)return;const phone=prompt("Phone:",item.phone);if(phone===null)return;const address=prompt("Address:",item.address||"");if(address===null)return;changes={name:name.trim(),age:Number(age),gender,phone:phone.trim(),address};}
  if(collection==="doctors"){const name=prompt("Doctor name:",item.name);if(name===null)return;const specialization=prompt("Specialization:",item.specialization);if(specialization===null)return;const phone=prompt("Phone:",item.phone);if(phone===null)return;const fee=prompt("Consultation fee:",item.consultation_fee);if(fee===null)return;changes={name:name.trim(),specialization:specialization.trim(),phone:phone.trim(),consultation_fee:Number(fee)};}
  if(collection==="appointments"){const date=prompt("Appointment date (YYYY-MM-DD):",dateOnly(item.appointment_date));if(date===null)return;const time=prompt("Appointment time (HH:MM:SS):",item.appointment_time);if(time===null)return;changes={appointment_date:date,appointment_time:time};}
  if(collection==="bills"){const amount=prompt("Bill amount:",item.amount);if(amount===null)return;const date=prompt("Bill date (YYYY-MM-DD):",dateOnly(item.bill_date));if(date===null)return;changes={amount:Number(amount),bill_date:date};}
  try{await api(`/${collection}/${id}`,{method:"PUT",body:JSON.stringify(changes)});await loadAllData();showMessage("Record updated successfully.");}catch(e){showMessage(e.message,true);}
}
async function deleteRecord(collection,id){if(!confirm(`Are you sure you want to delete this ${collection.slice(0,-1)} record?`))return;try{await api(`/${collection}/${id}`,{method:"DELETE"});await loadAllData();showMessage("Record deleted successfully.");}catch(e){showMessage(e.message,true);}}
function setupTableActions(){}

function updateDropdowns(){populateSelect("appointmentPatient",state.patients,p=>`${p.patient_id} - ${p.name}`);populateSelect("appointmentDoctor",state.doctors,d=>`${d.doctor_id} - ${d.name} (${d.specialization})`);populateSelect("billingPatient",state.patients,p=>`${p.patient_id} - ${p.name}`);updateAppointmentDropdown();}
function populateSelect(id,list,label){const select=byId(id);if(!select)return;const current=select.value;select.innerHTML=`<option value="">Select ${id.includes("Doctor")?"doctor":"patient"}</option>`;list.forEach(item=>{const option=document.createElement("option");option.value=item.patient_id??item.doctor_id;option.textContent=label(item);select.append(option);});if([...select.options].some(o=>o.value===current))select.value=current;}
function updateAppointmentDropdown(){const select=byId("billingAppointment");if(!select)return;const patientId=byId("billingPatient")?.value;const current=select.value;select.innerHTML='<option value="">Select appointment</option>';state.appointments.filter(a=>!patientId||String(a.patient_id)===String(patientId)).forEach(a=>{const option=document.createElement("option");option.value=a.appointment_id;option.textContent=`${a.appointment_id} - ${dateOnly(a.appointment_date)} ${timeOnly(a.appointment_time)}`;select.append(option);});if([...select.options].some(o=>o.value===current))select.value=current;}
byId("billingPatient")?.addEventListener("change",updateAppointmentDropdown);

async function loadReports(){
  const reportIds=["operationalReportBody","doctorPerformanceBody","outstandingBillsBody","monthlyRevenueBody"];
  reportIds.forEach(id=>{const body=byId(id);if(body)emptyRow(body,body.closest("table").querySelectorAll("thead th").length,"Loading report...");});
  const [operational,doctors,outstanding,revenue]=await Promise.all([api("/reports/operational"),api("/reports/doctor-performance"),api("/reports/outstanding-bills"),api("/reports/monthly-revenue")]);
  renderReport("operationalReportBody",operational.data||operational,["total_patients","total_doctors","total_appointments","completed_appointments","scheduled_appointments","total_billed","paid_revenue","outstanding_amount"],8);
  renderReport("doctorPerformanceBody",doctors.data||doctors,["doctor_id","doctor_name","specialization","total_appointments","completed_appointments","paid_revenue","performance_rank"],7);
  renderReport("outstandingBillsBody",outstanding.data||outstanding,["patient_id","patient_name","phone","pending_bills","outstanding_amount"],5);
  renderReport("monthlyRevenueBody",revenue.data||revenue,["month","total_revenue","paid_revenue","previous_month_revenue","revenue_difference","cumulative_revenue"],6);
}
function renderReport(bodyId,rows,keys,cols){const body=byId(bodyId);if(!body)return;body.replaceChildren();if(!Array.isArray(rows)||!rows.length)return emptyRow(body,cols,"No report data available.");rows.forEach(item=>{const row=document.createElement("tr");keys.forEach(k=>{let value=item[k];if(["total_billed","paid_revenue","outstanding_amount","outstanding_amount","total_revenue","previous_month_revenue","revenue_difference","cumulative_revenue"].includes(k))value=money(value);addCell(row,value??"—");});body.append(row);});}
function setupReportButtons(){byId("checkBillingIntegrityBtn")?.addEventListener("click",async()=>{const box=byId("integrityReportMessage");box.textContent="Checking billing records...";try{const result=await api("/reports/billing-integrity");const rows=result.data||[];box.textContent=rows.length?`${rows.length} billing issue(s) found. Check the backend response for details.`:"Billing integrity check passed. No invalid bills found.";}catch(e){box.textContent=e.message;}});byId("viewDatabaseTriggersBtn")?.addEventListener("click",async()=>{const box=byId("integrityReportMessage");box.textContent="Loading database triggers...";try{const result=await api("/reports/triggers");const rows=result.data||[];box.textContent=rows.length?rows.map(x=>`${x.TRIGGER_NAME} (${x.EVENT_MANIPULATION} on ${x.EVENT_OBJECT_TABLE})`).join(" | "):"No triggers were found in this database.";}catch(e){box.textContent=e.message;}});}

function patientName(id){return state.patients.find(p=>String(p.patient_id)===String(id))?.name||`Patient #${id}`;}
function doctorName(id){return state.doctors.find(d=>String(d.doctor_id)===String(id))?.name||`Doctor #${id}`;}
function addCell(row,value){const td=document.createElement("td");td.textContent=value??"—";row.append(td);}
function emptyRow(body,columns,message){const row=document.createElement("tr");const cell=document.createElement("td");cell.colSpan=columns;cell.className="empty-message";cell.textContent=message;row.append(cell);body.append(row);}
function setText(id,value){const el=byId(id);if(el)el.textContent=value;}
let messageTimer;
function showMessage(message,isError=false){const box=byId("appMessage");if(!box){alert(message);return;}box.textContent=message;box.hidden=false;box.style.background=isError?"#fff1f1":"#effaf6";box.style.color=isError?"#a52e2e":"#176b50";clearTimeout(messageTimer);messageTimer=setTimeout(()=>box.hidden=true,4500);}
