import React,{useEffect,useMemo,useState} from 'react';
import {SafeAreaView,ScrollView,View,Text,Pressable,TextInput,StyleSheet,Alert,AppState} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import {LANGUAGES,STRINGS,LanguageCode} from './src/i18n';
import ExpensesScreen from './src/ExpensesScreen';
import CalendarScreen from './src/CalendarScreen';
import RemindersScreen from './src/RemindersScreen';
import EmergencyScreen from './src/EmergencyScreen';
import AssistantScreen from './src/AssistantScreen';
import usePersistentState from './src/usePersistentState';
import BackupScreen from './src/BackupScreen';
import SecurityScreen,{readAppPin} from './src/SecurityScreen';
import * as SecureStore from 'expo-secure-store';

type Member={id:number;name:string;relation:string;phone:string};
type Doc={id:number;kind:string;number:string;expiry:string};
const MODULES=[{key:'family',icon:'👨‍👩‍👧‍👦'},{key:'documents',icon:'📁'},{key:'expenses',icon:'💳'},{key:'calendar',icon:'📅'},{key:'reminders',icon:'⏰'},{key:'emergency',icon:'🆘'},{key:'assistant',icon:'🤖'},{key:'backup',icon:'💾'},{key:'security',icon:'🔐'}] as const;
const DOC_TYPES=['Passport','Emirates ID','UAE Visa','Driving Licence','Health Insurance','Other'];
function expiryInfo(date:string){
 const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
 if(!match)return null;
 const d=new Date(Number(match[1]),Number(match[2])-1,Number(match[3]));
 if(d.getFullYear()!==Number(match[1])||d.getMonth()!==Number(match[2])-1||d.getDate()!==Number(match[3]))return null;
 const today=new Date();today.setHours(0,0,0,0);
 const days=Math.ceil((d.getTime()-today.getTime())/86400000);
 return {days,status:days<0?'expired':days<=30?'dueSoon':'valid'};
}
export default function App(){
 const [language,setLanguage]=usePersistentState<LanguageCode>('language','en');
 const [screen,setScreen]=useState<'home'|'family'|'documents'|'expenses'|'calendar'|'reminders'|'emergency'|'assistant'|'backup'|'security'|'tools'>('home');
 const [selected,setSelected]=useState<string|null>(null);
 const [locked,setLocked]=useState(false);const [unlockPin,setUnlockPin]=useState('');const [pinReady,setPinReady]=useState(false);
 useEffect(()=>{readAppPin().then(pin=>{setLocked(!!pin);setPinReady(true);});const sub=AppState.addEventListener('change',state=>{if(state==='active'){readAppPin().then(pin=>{if(pin)setLocked(true);});}});return()=>sub.remove();},[]);
 async function unlock(){const saved=await SecureStore.getItemAsync('lifehub.app.pin');if(saved&&saved===unlockPin){setLocked(false);setUnlockPin('');}else{setUnlockPin('');Alert.alert('LIFE HUB',language==='ml'?'തെറ്റായ PIN. വീണ്ടും ശ്രമിക്കുക.':'Incorrect PIN. Try again.');}}
 const [members,setMembers]=usePersistentState<Member[]>('family.members',[]);
 const [name,setName]=useState(''),[relation,setRelation]=useState('self'),[phone,setPhone]=useState('');
 const [docType,setDocType]=useState('Passport'),[docNumber,setDocNumber]=useState(''),[expiry,setExpiry]=useState('');
 const [docs,setDocs]=usePersistentState<Doc[]>('documents.records',[]);const [error,setError]=useState('');
 const t=useMemo(()=>STRINGS[language],[language]);
 const relationOptions=[['self',t.self],['spouse',t.spouse],['child',t.child],['parent',t.parent],['other',t.other]];
 function addMember(){if(!name.trim()){setError(t.required);return;}setMembers(p=>[...p,{id:Date.now(),name:name.trim(),relation,phone:phone.trim()}]);setName('');setPhone('');setRelation('self');setError('');}
 function removeMember(id:number){Alert.alert(t.remove,'',[{text:t.close,style:'cancel'},{text:t.remove,style:'destructive',onPress:()=>setMembers(p=>p.filter(m=>m.id!==id))}]);}
 function addDoc(){const info=expiryInfo(expiry);if(!info){setError(t.invalidDate);return;}setDocs(p=>[...p,{id:Date.now(),kind:docType,number:docNumber.trim(),expiry}]);setDocNumber('');setExpiry('');setError('');}
 function removeDoc(id:number){Alert.alert(t.remove,'',[{text:t.close,style:'cancel'},{text:t.remove,style:'destructive',onPress:()=>setDocs(p=>p.filter(d=>d.id!==id))}]);}
 const statusLabel=(status:string)=>status==='expired'?t.expired:status==='dueSoon'?t.dueSoon:t.valid;
 const isRTL=language==='ar'||language==='ur';
 const navText=language==='ml'?['ഹോം','കുടുംബം','രേഖകൾ','ചെലവുകൾ','കൂടുതൽ']:language==='ar'?['الرئيسية','العائلة','الوثائق','المصروفات','المزيد']:language==='hi'?['होम','परिवार','दस्तावेज़','खर्च','और']:language==='ur'?['گھر','خاندان','دستاویزات','اخراجات','مزید']:language==='bn'?['হোম','পরিবার','নথি','খরচ','আরও']:language==='fil'?['Home','Family','Files','Expenses','More']:['Home','Family','Files','Expenses','More'];
 const toolItems=[{key:'calendar',icon:'📅',title:t.calendar},{key:'reminders',icon:'⏰',title:t.reminders},{key:'emergency',icon:'🆘',title:t.emergency},{key:'assistant',icon:'🤖',title:language==='ml'?'AI വ്യക്തിഗത സഹായി':'AI Personal Assistant'},{key:'backup',icon:'💾',title:language==='ml'?'ബാക്കപ്പ് & റീസ്റ്റോർ':'Backup & Restore'},{key:'security',icon:'🔐',title:language==='ml'?'സുരക്ഷ & സ്വകാര്യത':'Security & Privacy'}] as const;
 function goTab(tab:'home'|'family'|'documents'|'expenses'|'tools'){setScreen(tab);setSelected(null);}
 return <SafeAreaView style={s.safe}><StatusBar style="dark"/><ScrollView contentContainerStyle={[s.container,isRTL&&{direction:'rtl'}]}>
 <View style={s.header}><View><Text style={s.brand}>LIFE HUB</Text><Text style={s.tagline}>{t.tagline}</Text></View><Text style={s.avatar}>◉</Text></View>
 {screen==='home'?<>
  <Text style={s.welcome}>{t.welcome}</Text><Text style={s.sub}>{t.subtitle}</Text>
  <Text style={s.section}>{t.language}</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.langRow}>{LANGUAGES.map(x=><Pressable key={x.code} onPress={()=>setLanguage(x.code)} style={[s.chip,language===x.code&&s.chipOn]}><Text style={[s.chipText,language===x.code&&s.chipTextOn]}>{x.label}</Text></Pressable>)}</ScrollView>
  <Text style={s.section}>{t.modules}</Text><View style={s.grid}>{MODULES.map(x=><Pressable key={x.key} onPress={()=>x.key==='family'?setScreen('family'):x.key==='documents'?setScreen('documents'):x.key==='expenses'?setScreen('expenses'):x.key==='calendar'?setScreen('calendar'):x.key==='reminders'?setScreen('reminders'):x.key==='emergency'?setScreen('emergency'):x.key==='assistant'?setScreen('assistant'):x.key==='backup'?setScreen('backup'):x.key==='security'?setScreen('security'):setSelected(x.key)} style={s.card}><Text style={s.icon}>{x.icon}</Text><Text style={s.cardTitle}>{x.key==='assistant'?(language==='ml'?'AI വ്യക്തിഗത സഹായി':language==='ar'?'المساعد الشخصي':language==='hi'?'AI व्यक्तिगत सहायक':language==='ur'?'AI ذاتی معاون':language==='bn'?'AI ব্যক্তিগত সহকারী':language==='fil'?'AI Personal Assistant':'AI Personal Assistant'):x.key==='backup'?(language==='ml'?'ബാക്കപ്പ് & റീസ്റ്റോർ':language==='ar'?'النسخ الاحتياطي':language==='hi'?'बैकअप और रीस्टोर':language==='ur'?'بیک اپ':language==='bn'?'ব্যাকআপ':language==='fil'?'Backup':'Backup & Restore'):x.key==='security'?(language==='ml'?'സുരക്ഷ & സ്വകാര്യത':language==='ar'?'الأمان والخصوصية':language==='hi'?'सुरक्षा और गोपनीयता':language==='ur'?'سیکیورٹی':language==='bn'?'নিরাপত্তা':language==='fil'?'Security':'Security & Privacy'):t[x.key as keyof typeof t]}</Text><Text style={s.hint}>{t.open}</Text></Pressable>)}</View>
  {selected&&<View style={s.notice}><Text style={s.noticeTitle}>{String(t[selected as keyof typeof t]??selected)}</Text><Text style={s.noticeText}>{t.moduleComing}</Text><Pressable onPress={()=>setSelected(null)}><Text style={s.actionText}>{t.close}</Text></Pressable></View>}
 </>:<>
  <Pressable onPress={()=>setScreen('home')}><Text style={s.back}>‹  {t.back}</Text></Pressable>
  {screen==='expenses'?<ExpensesScreen language={language}/>:screen==='calendar'?<CalendarScreen language={language}/>:screen==='reminders'?<RemindersScreen language={language}/>:screen==='emergency'?<EmergencyScreen language={language}/>:screen==='assistant'?<AssistantScreen language={language}/>:screen==='backup'?<BackupScreen language={language}/>:screen==='security'?<SecurityScreen language={language} onPinChanged={()=>readAppPin().then(pin=>setLocked(false))}/>:screen==='tools'?<>
    <Text style={s.pageTitle}>{language==='ml'?'മറ്റ് സൗകര്യങ്ങൾ':language==='ar'?'المزيد من الأدوات':language==='hi'?'अन्य टूल':'More tools'}</Text>
    <Text style={s.sub}>{language==='ml'?'LIFE HUB-ലെ മറ്റ് മൊഡ്യൂളുകൾ തുറക്കുക.':'Open the other LIFE HUB modules.'}</Text>
    <View style={s.toolList}>{toolItems.map(item=><Pressable key={item.key} onPress={()=>setScreen(item.key)} style={s.toolRow}><Text style={s.toolIcon}>{item.icon}</Text><Text style={s.toolTitle}>{item.title}</Text><Text style={s.toolArrow}>{isRTL?'‹':'›'}</Text></Pressable>)}</View>
   </>:screen==='family'?<>
   <Text style={s.pageTitle}>{t.profileTitle}</Text><View style={s.form}>
    <Text style={s.label}>{t.name} *</Text><TextInput value={name} onChangeText={v=>{setName(v);setError('')}} placeholder={t.name} style={s.input}/>
    <Text style={s.label}>{t.relation}</Text><View style={s.options}>{relationOptions.map(([k,v])=><Pressable key={k} onPress={()=>setRelation(k)} style={[s.option,relation===k&&s.optionOn]}><Text style={[s.optionText,relation===k&&s.optionTextOn]}>{v}</Text></Pressable>)}</View>
    <Text style={s.label}>{t.phone}</Text><TextInput value={phone} onChangeText={setPhone} placeholder={t.phone} keyboardType="phone-pad" style={s.input}/>
    {!!error&&<Text style={s.error}>{error}</Text>}<Pressable onPress={addMember} style={s.add}><Text style={s.addText}>＋  {t.add}</Text></Pressable>
   </View><Text style={s.section}>{t.members} ({members.length})</Text>
   {members.length===0?<Text style={s.empty}>{t.empty}</Text>:members.map(m=><View key={m.id} style={s.member}><View style={{flex:1}}><Text style={s.memberName}>{m.name}</Text><Text style={s.meta}>{relationOptions.find(([k])=>k===m.relation)?.[1]}{m.phone?' · '+m.phone:''}</Text></View><Pressable onPress={()=>removeMember(m.id)}><Text style={s.remove}>{t.remove}</Text></Pressable></View>)}
  </>:<>
   <Text style={s.pageTitle}>{t.docsTitle}</Text><View style={s.form}>
    <Text style={s.label}>{t.docType}</Text><View style={s.options}>{DOC_TYPES.map(x=><Pressable key={x} onPress={()=>setDocType(x)} style={[s.option,docType===x&&s.optionOn]}><Text style={[s.optionText,docType===x&&s.optionTextOn]}>{x}</Text></Pressable>)}</View>
    <Text style={s.label}>{t.docNumber}</Text><TextInput value={docNumber} onChangeText={setDocNumber} placeholder={t.docNumber} style={s.input}/>
    <Text style={s.label}>{t.expiry}</Text><TextInput value={expiry} onChangeText={v=>{setExpiry(v);setError('')}} placeholder="2027-12-31" keyboardType="numbers-and-punctuation" style={s.input}/>
    {!!error&&<Text style={s.error}>{error}</Text>}<Pressable onPress={addDoc} style={s.add}><Text style={s.addText}>＋  {t.addDoc}</Text></Pressable>
   </View>
   <Text style={s.section}>{t.savedDocs} ({docs.length})</Text>
   {docs.length===0?<Text style={s.empty}>{t.noDocs}</Text>:docs.map(d=>{const info=expiryInfo(d.expiry);return <View key={d.id} style={s.member}><View style={{flex:1}}><Text style={s.memberName}>{d.kind}</Text><Text style={s.meta}>{d.number?d.number+' · ':''}{d.expiry}</Text><Text style={[s.status,info?.status==='expired'?s.bad:info?.status==='dueSoon'?s.warn:s.good]}>{info?statusLabel(info.status):t.invalidDate}{info&&info.days>=0?' · '+info.days+' '+t.daysLeft:''}</Text></View><Pressable onPress={()=>removeDoc(d.id)}><Text style={s.remove}>{t.remove}</Text></Pressable></View>})}
   <Text style={s.disclaimer}>{t.docDisclaimer}</Text>
  </>}
 </>}
 <Text style={s.footer}>LIFE HUB · V1.0 · Phase 13</Text>
 </ScrollView><View style={[s.bottomNav,isRTL&&{flexDirection:'row-reverse'}]}>
   {(['home','family','documents','expenses','tools'] as const).map((tab,i)=><Pressable key={tab} onPress={()=>goTab(tab)} style={s.navItem}><Text style={[s.navIcon,(screen===tab||((tab==='tools')&&(['calendar','reminders','emergency','assistant','backup','security'].includes(screen))) )&&s.navActive]}>{['⌂','♧','▤','◫','•••'][i]}</Text><Text style={[s.navLabel,(screen===tab||((tab==='tools')&&(['calendar','reminders','emergency','assistant','backup','security'].includes(screen))) )&&s.navLabelActive]}>{navText[i]}</Text></Pressable>)}
  </View>{pinReady&&locked&&<View style={s.lockOverlay}><Text style={s.lockIcon}>🔐</Text><Text style={s.lockTitle}>{language==='ml'?'LIFE HUB ലോക്ക് ചെയ്തിരിക്കുന്നു':'LIFE HUB is locked'}</Text><TextInput value={unlockPin} onChangeText={v=>setUnlockPin(v.replace(/\D/g,'').slice(0,6))} placeholder={language==='ml'?'PIN നൽകുക':'Enter PIN'} keyboardType="number-pad" secureTextEntry maxLength={6} style={s.lockInput}/><Pressable onPress={unlock} style={s.add}><Text style={s.addText}>{language==='ml'?'തുറക്കുക':'Unlock'}</Text></Pressable></View>}</SafeAreaView>;
}
const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:'#F4F7FB'},lockOverlay:{position:'absolute',top:0,left:0,right:0,bottom:0,backgroundColor:'#F4F7FB',justifyContent:'center',padding:28},lockIcon:{fontSize:48,textAlign:'center',marginBottom:16},lockTitle:{fontSize:22,fontWeight:'800',color:'#182B49',textAlign:'center',marginBottom:20},lockInput:{height:52,borderWidth:1,borderColor:'#D9E2EE',borderRadius:12,paddingHorizontal:16,backgroundColor:'#fff',fontSize:20,textAlign:'center',letterSpacing:8},container:{padding:20,paddingTop:28,paddingBottom:36},header:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:28},
 brand:{fontSize:28,fontWeight:'800',letterSpacing:1,color:'#1557A5'},tagline:{fontSize:11,color:'#718096',letterSpacing:1,marginTop:4},avatar:{fontSize:26,color:'#1557A5',backgroundColor:'#E3EEFC',padding:10,borderRadius:30},
 welcome:{fontSize:25,fontWeight:'700',color:'#182B49'},sub:{fontSize:14,color:'#718096',marginTop:7,marginBottom:24},section:{fontSize:16,fontWeight:'700',color:'#243B5A',marginBottom:12,marginTop:20},
 langRow:{gap:8,paddingBottom:12},chip:{paddingVertical:9,paddingHorizontal:13,borderRadius:20,backgroundColor:'#E7EDF5'},chipOn:{backgroundColor:'#1557A5'},chipText:{fontSize:12,color:'#34445C',fontWeight:'600'},chipTextOn:{color:'#FFF'},
 grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:12},card:{width:'48%',minHeight:132,backgroundColor:'#FFF',borderRadius:18,padding:16,borderWidth:1,borderColor:'#E6ECF3',justifyContent:'space-between'},
 icon:{fontSize:27},cardTitle:{fontSize:15,fontWeight:'700',color:'#213653',marginTop:12},hint:{fontSize:11,color:'#7A8BA3',marginTop:7},notice:{marginTop:20,padding:16,borderRadius:16,backgroundColor:'#E8F1FD'},noticeTitle:{fontSize:16,fontWeight:'700',color:'#1557A5'},noticeText:{fontSize:13,color:'#3E526F',marginTop:6},actionText:{fontSize:13,fontWeight:'700',color:'#1557A5',marginTop:12},
 back:{fontSize:14,fontWeight:'600',color:'#1557A5',marginBottom:16},pageTitle:{fontSize:22,fontWeight:'800',color:'#182B49',marginBottom:18},form:{backgroundColor:'#FFF',borderRadius:18,padding:16,borderWidth:1,borderColor:'#E6ECF3'},
 label:{fontSize:13,fontWeight:'700',color:'#34445C',marginBottom:7,marginTop:8},input:{height:46,borderWidth:1,borderColor:'#D9E2EE',borderRadius:10,paddingHorizontal:12,fontSize:15,color:'#182B49',backgroundColor:'#FBFCFE'},
 options:{flexDirection:'row',flexWrap:'wrap',gap:7},option:{paddingVertical:8,paddingHorizontal:10,borderRadius:18,backgroundColor:'#EEF2F7'},optionOn:{backgroundColor:'#1557A5'},optionText:{fontSize:12,color:'#34445C'},optionTextOn:{color:'#FFF'},
 error:{color:'#B42318',fontSize:12,marginTop:8},add:{backgroundColor:'#1557A5',padding:14,borderRadius:12,alignItems:'center',marginTop:16},addText:{color:'#FFF',fontWeight:'700',fontSize:14},
 empty:{fontSize:13,color:'#718096',padding:16,backgroundColor:'#FFF',borderRadius:12},member:{flexDirection:'row',alignItems:'center',padding:14,backgroundColor:'#FFF',borderRadius:12,marginBottom:8,borderWidth:1,borderColor:'#E6ECF3'},
 memberName:{fontSize:15,fontWeight:'700',color:'#213653'},meta:{fontSize:12,color:'#718096',marginTop:4},remove:{fontSize:12,color:'#B42318',fontWeight:'700'},status:{fontSize:12,fontWeight:'700',marginTop:6},bad:{color:'#B42318'},warn:{color:'#B7791F'},good:{color:'#16804A'},disclaimer:{fontSize:11,color:'#7A8798',lineHeight:16,marginTop:18},footer:{textAlign:'center',fontSize:11,color:'#98A5B6',marginTop:30}
});
