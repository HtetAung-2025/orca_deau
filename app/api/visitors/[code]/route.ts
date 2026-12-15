import { NextResponse } from "next/server";

const ja:Record<string,string>={aspiration:"憧れ",aesthetics:"形・美しさ",intuitive:"直感",insight:"柔軟",action:"行動",quality:"持ち味",interest:"興味・関心",motivation:"原動力"};
const translate=(value:unknown)=>String(value??"").split(",").map(part=>ja[part.trim().toLowerCase()]??part.trim()).join("、");

export async function GET(_req:Request,{params}:{params:Promise<{code:string}>}){
  const {code}=await params;const base=process.env.VISITOR_API_BASE_URL;
  if(!base)return NextResponse.json({error:"VISITOR_API_BASE_URL is not configured"},{status:500});
  try{
    const response=await fetch(`${base.replace(/\/$/,"")}/api/visits?code=${encodeURIComponent(code)}`,{cache:"no-store"});
    if(!response.ok)return NextResponse.json({error:"Visitor not found"},{status:response.status});
    const payload=await response.json();const visit={...(payload.visit??payload.data??payload)};const selections={...(visit.selections??{})};
    visit.flowers=translate(visit.flowers);for(const key of ["motivation","interest","action","quality"])if(selections[key])selections[key]=translate(selections[key]);visit.selections=selections;
    return NextResponse.json({...payload,visit});
  }catch{return NextResponse.json({error:"Visitor service unavailable"},{status:502})}
}
