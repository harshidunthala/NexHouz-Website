import { OFFICIAL_URLS as U, FIND_OFFICE_MAPS_URL } from './config'
import { Globe, AtSign, Instagram, MessageCircle, MapPin } from 'lucide-react'
import { Linkedin, Youtube, Twitter, Facebook } from './icons'
export type SocialKey = 'instagram'|'facebook'|'twitter'|'linkedin'|'threads'|'youtube'
export const SOCIAL_ICONS = { instagram: Instagram, facebook: Facebook, twitter: Twitter, linkedin: Linkedin, threads: AtSign, youtube: Youtube }
// TODO: replace with NexHouz's real official URLs
export const OFFICIAL = [
 { label:'LinkedIn', url:U.linkedin, Icon:Linkedin }, { label:'YouTube', url:U.youtube, Icon:Youtube },
 { label:'Website', url:U.website, Icon:Globe }, { label:'Threads', url:U.threads, Icon:AtSign },
 { label:'Twitter', url:U.twitter, Icon:Twitter }, { label:'Instagram', url:U.instagram, Icon:Instagram },
 { label:'Facebook', url:U.facebook, Icon:Facebook }, { label:'WhatsApp Channel', url:U.whatsapp, Icon:MessageCircle },
 { label:'Find Our Office', url:FIND_OFFICE_MAPS_URL, Icon:MapPin } ]
export interface Advisor { id:string; name:string; role:string; photo?:string; links:Partial<Record<SocialKey,string>> }
const l=(n:string)=>({instagram:`https://instagram.com/${n}`,facebook:`https://facebook.com/${n}`,twitter:`https://x.com/${n}`,linkedin:`https://linkedin.com/in/${n}`,threads:`https://threads.net/@${n}`,youtube:`https://youtube.com/@${n}`})
// Sample data. Put photos in /public/advisors/ and set `photo`.
export const ADVISORS: Advisor[] = [
 {id:'harshitha',photo:'/advisors/harshitha.jpg',name:'Harshitha',role:'Real Estate Advisor',links:l('harshitha')},
 {id:'sai-kumar',photo:'/advisors/sai-kumar.jpg',name:'Sai Kumar',role:'Real Estate Advisor',links:l('saikumar')},
 {id:'vikram-reddy',photo:'/advisors/vikram-reddy.jpg',name:'Vikram Reddy',role:'Real Estate Advisor',links:l('vikramreddy')},
 {id:'priya-sharma',photo:'/advisors/priya-sharma.jpg',name:'Priya Sharma',role:'Real Estate Advisor',links:l('priyasharma')}]
