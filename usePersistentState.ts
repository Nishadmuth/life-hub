import {useEffect,useState} from 'react';
import type {Dispatch,SetStateAction} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Small local-device persistence hook. Data is stored on this device only. */
export default function usePersistentState<T>(key:string, initialValue:T):[T,Dispatch<SetStateAction<T>>,boolean]{
 const [value,setValue]=useState<T>(initialValue);
 const [loaded,setLoaded]=useState(false);
 useEffect(()=>{let active=true;(async()=>{try{const raw=await AsyncStorage.getItem(`lifehub.v1.${key}`);if(active&&raw!==null)setValue(JSON.parse(raw) as T);}catch(e){console.warn('LIFE HUB: unable to load local data',key,e);}finally{if(active)setLoaded(true);}})();return()=>{active=false;};},[key]);
 useEffect(()=>{if(!loaded)return;AsyncStorage.setItem(`lifehub.v1.${key}`,JSON.stringify(value)).catch(e=>console.warn('LIFE HUB: unable to save local data',key,e));},[key,value,loaded]);
 return [value,setValue,loaded];
}
