export const assetTypes = [
  ['cbg','Biogas / Compressed Biogas (CBG)','बायोगैस / कंप्रेस्ड बायोगैस (CBG)'],
  ['biomass','Industrial biomass boiler / fuel switching','औद्योगिक बायोमास बॉयलर / ईंधन बदलाव'],
  ['biochar','Biochar kiln / agri-waste pyrolysis','बायोचार भट्ठी / कृषि अवशेष पायरोलिसिस'],
  ['ev','Commercial EV fleet','व्यावसायिक इलेक्ट्रिक वाहन बेड़ा'],
  ['rooftop-solar','Grid-connected rooftop solar','ग्रिड से जुड़ा रूफटॉप सोलर'],
  ['farmland','Agricultural land / soil carbon','खेती की ज़मीन / मृदा कार्बन'],
  ['agroforestry','Agroforestry','कृषि-वानिकी'],
  ['forest','Forest, plantation or land restoration','जंगल, बाग़ान या भूमि पुनर्स्थापन'],
  ['mangrove','Mangrove or coastal restoration','मैंग्रोव या तटीय पुनर्स्थापन'],
  ['livestock','Livestock methane recovery','पशुधन से मीथेन पुनर्प्राप्ति'],
  ['waste','Landfill or waste management','लैंडफ़िल या कचरा प्रबंधन'],
  ['renewable','Other renewable generation','अन्य नवीकरणीय ऊर्जा उत्पादन'],
  ['industrial','Other industrial facility','अन्य औद्योगिक सुविधा'],
  ['hydrogen','Green hydrogen','हरित हाइड्रोजन'],
  ['weathering','Enhanced rock weathering','एन्हान्स्ड रॉक वेदरिंग'],
  ['other','Other or not sure','अन्य या अभी तय नहीं'],
];

export const operatingStages = [
  ['planned','Planned / Pre-Commissioning','योजना में / कमीशनिंग से पहले'],
  ['construction','Under Construction','निर्माणाधीन'],
  ['new','Already Operating < 1 yr','एक वर्ष से कम समय से चालू'],
  ['established','Already Operating > 1 yr','एक वर्ष या अधिक समय से चालू'],
];

export const telemetryOptions = [
  ['gas','Flow meter or gas telemetry','फ़्लो मीटर या गैस टेलीमेट्री'],
  ['energy','Fuel or energy meter','ईंधन या ऊर्जा मीटर'],
  ['gps','GPS boundary or fleet tracking','जीपीएस सीमा या वाहन ट्रैकिंग'],
  ['multiple','Multiple sources with records','रिकॉर्ड वाले कई स्रोत'],
  ['planned','Monitoring planned','निगरानी की योजना है'],
  ['unknown','None yet / not sure','अभी उपलब्ध नहीं / पता नहीं'],
];

export const applicantRoles = [
  ['asset-owner','Asset Owner','परिसंपत्ति मालिक'],
  ['installer','OEM / EPC Installer','OEM / EPC इंस्टॉलर'],
  ['cooperative','FPO / Cooperative','FPO / सहकारी संस्था'],
  ['msme','Industrial MSME','औद्योगिक MSME'],
  ['other','Other','अन्य'],
];

export const assessmentConsentVersion = 'assessment-2026-12';
export const optionLabel = (options,value,hindi = false) => options.find(([key])=>key===value)?.[hindi?2:1];
const priorityAssets = new Set(['cbg','biomass','biochar']);

export function preliminaryFit(asset,stage) {
  if (asset==='rooftop-solar'||stage==='established') return 'review';
  if (priorityAssets.has(asset)&&['planned','construction','new'].includes(stage)) return 'priority';
  return 'screen';
}
