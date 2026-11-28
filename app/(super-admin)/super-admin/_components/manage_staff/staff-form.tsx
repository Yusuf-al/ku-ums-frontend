"use client";
import { useState } from "react";
export function StaffForm() {
 const [data,setData]=useState({name:"",email:"",phone:"",employeeId:"",designation:"",employmentType:"PERMANENT",office:"",school:"",discipline:""});
 const set=(key:keyof typeof data,value:string)=>setData(old=>({...old,[key]:value}));
 const cls="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100";
 const field=(label:string,key:keyof typeof data,required=false,placeholder="")=><label className="block text-sm font-medium text-slate-700">{label}{required&&<span className="text-rose-500"> *</span>}<input required={required} value={data[key]} onChange={e=>set(key,e.target.value)} placeholder={placeholder} className={cls}/></label>;
 return <form onSubmit={e=>{e.preventDefault();console.info("Connect create-staff API:",data);alert("Demo only: connect this form to your create-staff API.");}} className="space-y-5">
 <section className="rounded-xl border bg-white p-5 shadow-sm"><h2 className="font-semibold">Personal information</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">{field("Full name","name",true,"Enter full name")}{field("Email address","email",true,"name@ku.ac.bd")}{field("Phone number","phone",false,"01XXXXXXXXX")}</div></section>
 <section className="rounded-xl border bg-white p-5 shadow-sm"><h2 className="font-semibold">Employment information</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">{field("Employee ID","employeeId",false,"KU-STAFF-XXX")}{field("Designation","designation",true,"Administrative Officer")}<label className="block text-sm font-medium">Employment type<select value={data.employmentType} onChange={e=>set("employmentType",e.target.value)} className={cls}><option>PERMANENT</option><option>CONTRACTUAL</option><option>TEMPORARY</option></select></label></div></section>
 <section className="rounded-xl border bg-white p-5 shadow-sm"><h2 className="font-semibold">Organizational assignment</h2><p className="mt-1 text-sm text-slate-500">Replace these inputs with school, discipline, and office options from your API.</p><div className="mt-4 grid gap-4 sm:grid-cols-2">{field("Office / authority","office")}{field("School","school")}{field("Discipline","discipline")}</div></section>
 <div className="flex justify-end"><button className="rounded-lg bg-[#00AEEF] px-5 py-2.5 text-sm font-semibold text-white">Create staff profile</button></div></form>;
}
