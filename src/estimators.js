export const gridFactor = 0.71;
export const fuelFactors = Object.freeze({diesel:0.0741,coal:0.0946,png:0.0561});
export const freightFactors = Object.freeze({road:0.10,rail:0.03,sea:0.016,air:0.60});
export const venueFactors = Object.freeze({outdoor:0.5,meeting:2,convention:5});
export const travelFactors = Object.freeze({flight:0.15,surface:0.08});

export const calculatorSources = {
  grid:'https://www.cea.nic.in/cdm-co2-baseline-view?heading=CDM-CO%E2%82%82+Baseline+Database+Reports&headingHi=CDM-CO%E2%82%82+%E0%A4%AC%E0%A5%87%E0%A4%B8%E0%A4%B2%E0%A4%BE%E0%A4%87%E0%A4%A8+%E0%A4%A1%E0%A5%87%E0%A4%9F%E0%A4%BE%E0%A4%AC%E0%A5%87%E0%A4%B8+%E0%A4%B0%E0%A4%BF%E0%A4%AA%E0%A5%8B%E0%A4%B0%E0%A5%8D%E0%A4%9F%E0%A5%87%E0%A4%82&lang=en&mappingId=234',
  fuels:'https://www.ipcc-nggip.iges.or.jp/public/2006gl/pdf/2_Volume2/V2_2_Ch2_Stationary_Combustion.pdf#page=18',
  transport:'https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2026',
  bee:'https://www.beeindia.gov.in/view_content.php?lang=1&lid=571',
  biochar:'https://verra.org/methodologies/vm0044-biochar-utilization-in-soil-and-non-soil-applications-v1-2/',
  puro:'https://puro.earth/methodologies/biochar/',
  restoration:'https://egazette.gov.in/WriteReadData/2025/265796.pdf',
};

export const assetPresets = {
  cbg:{reference:'BM WA03.003',sources:['bee'],activity:1500,project:400,spread:25},
  biomass:{reference:'BM IN02.001',sources:['bee'],activity:3600,project:1100,spread:25},
  biochar:{reference:'Puro.earth / Verra VM0044',sources:['puro','biochar'],activity:2000,project:500,spread:25},
  ev:{reference:'',sources:[],activity:220,project:120,spread:30},
  hydrogen:{reference:'BM EN01.002',sources:['bee'],activity:900,project:350,spread:30},
  forest:{reference:'MoEFCC Green Credit Programme',sources:['restoration'],activity:250,project:100,spread:40},
};

function inputs(data, limits) {
  const result={};
  for(const [key,max] of Object.entries(limits)) {
    const value=data[key];
    if(typeof value!=='string'&&typeof value!=='number')return null;
    const amount=Number(value);
    if(!Number.isFinite(amount)||amount<0||amount>max)return null;
    result[key]=amount;
  }
  return result;
}

export function estimateAsset(data) {
  const values=inputs(data,{activity:1e10,project:1e10,spread:100});
  if(!values)return null;
  const net=Math.max(0,values.activity-values.project);
  return {low:net*(1-values.spread/100),high:net*(1+values.spread/100),review:data.stage==='operating'||data.asset==='rooftop-solar'};
}

export function estimateCompany(data) {
  const values=inputs(data,{electricity:1e10,diesel:1e10,coal:1e10,png:1e10});
  if(!values)return null;
  const scope1=Object.entries(fuelFactors).reduce((sum,[key,factor])=>sum+values[key]*factor,0);
  const scope2=values.electricity*gridFactor;
  return {scope1,scope2,total:scope1+scope2};
}

export function estimateEvent(data) {
  const values=inputs(data,{attendees:1e7,days:366,flightShare:100,flightDistance:50000,surfaceDistance:50000});
  if(!values||!Number.isInteger(values.attendees)||!Number.isInteger(values.days)||!Object.hasOwn(venueFactors,data.venue))return null;
  if(!values.days)return {total:0};
  const air=values.flightShare/100;
  const travel=air*values.flightDistance*travelFactors.flight+(1-air)*values.surfaceDistance*travelFactors.surface;
  return {total:values.attendees*(travel+values.days*venueFactors[data.venue])/1000};
}

export function estimateShipment(data) {
  const values=inputs(data,{weight:1e8,distance:50000});
  if(!values||!Object.hasOwn(freightFactors,data.mode))return null;
  return {total:values.weight*values.distance*freightFactors[data.mode]/1000};
}

export function offsetBudget(low,high,benchmark) {
  if(!benchmark||![benchmark.usd,benchmark.rate].every(value=>Number.isFinite(value)&&value>0))return null;
  return {usd:[low*benchmark.usd,high*benchmark.usd],inr:[low*benchmark.usd*benchmark.rate,high*benchmark.usd*benchmark.rate]};
}
