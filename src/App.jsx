import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingCart, Star, Clock, ChevronRight, ArrowLeft, Bell, Search,
  User, CheckCircle, Tag, Shield, Crown, Plus, Minus, X, Check,
  Download, Share2, TrendingUp, Package, RotateCcw, UtensilsCrossed,
  CreditCard, Wallet, Smartphone, Award, MapPin, Phone, Settings,
  LogOut, Heart, ChefHat, Zap, BarChart2, AlertCircle
} from 'lucide-react'

// ─── CONSTANTS ────────────────────────────────────────────────
const C = {
  bg:      '#F0F4FF',
  card:    '#FFFFFF',
  surface: '#E8EFFE',
  border:  'rgba(30,58,138,0.1)',
  primary: '#1E3A8A',
  gold:    '#D97706',
  green:   '#16A34A',
  red:     '#DC2626',
  text:    '#0F172A',
  sub:     '#475569',
  dim:     '#94A3B8',
  shadow:  '0 2px 12px rgba(30,58,138,0.1)',
}

const DISHES = [
  { id:1, name:'Rayudu Special Mutton Biryani', price:220, cat:'Biryani', rating:4.8, reviews:342, time:25, bg:'linear-gradient(135deg,#DBEAFE,#BFDBFE)', badge:'Signature', emoji:'🍛' },
  { id:2, name:'Mutton Combo Plate',            price:280, cat:'Combo',   rating:4.7, reviews:218, time:20, bg:'linear-gradient(135deg,#FEF3C7,#FDE68A)', badge:'Bestseller', emoji:'🥩' },
  { id:3, name:'Chicken Biryani',               price:180, cat:'Biryani', rating:4.6, reviews:156, time:20, bg:'linear-gradient(135deg,#DCFCE7,#BBF7D0)', badge:null, emoji:'🍗' },
  { id:4, name:'Mutton Curry + Rice',           price:150, cat:'Curry',   rating:4.5, reviews:98,  time:15, bg:'linear-gradient(135deg,#EDE9FE,#DDD6FE)', badge:null, emoji:'🍲' },
  { id:5, name:'Chicken Fry',                   price:160, cat:'Fry',     rating:4.4, reviews:87,  time:15, bg:'linear-gradient(135deg,#FEF3C7,#FED7AA)', badge:'Spicy', emoji:'🍳' },
  { id:6, name:'Egg Biryani',                   price:120, cat:'Biryani', rating:4.3, reviews:65,  time:18, bg:'linear-gradient(135deg,#E0F2FE,#BAE6FD)', badge:null, emoji:'🥚' },
]

const CATS = ['All','Biryani','Combo','Curry','Fry']
const ORDER = { id:'#RG-7749', otp:'7429', chef:'Raju', time:'8:22 PM' }
const USER = { name:'Rahul', phone:'+91 98765 43210', points:340 }

const fmt = n => '₹' + Math.round(n)
const fadeUp = { initial:{opacity:0,y:14}, animate:{opacity:1,y:0}, exit:{opacity:0,y:-14}, transition:{duration:0.25} }
const sp = { type:'spring', stiffness:320, damping:26 }

// ─── SMALL REUSABLES ─────────────────────────────────────────
function Div({ style, children, ...p }) { return <div style={style} {...p}>{children}</div> }

function RatingRow({ rating, reviews, time }) {
  return (
    <div style={{display:'flex',alignItems:'center',gap:10}}>
      <div style={{display:'flex',alignItems:'center',gap:4}}>
        <Star size={12} fill={C.gold} color={C.gold}/>
        <span style={{color:C.text,fontSize:12,fontWeight:600}}>{rating}</span>
        <span style={{color:C.sub,fontSize:12}}>({reviews})</span>
      </div>
      <span style={{color:C.dim,fontSize:12}}>·</span>
      <div style={{display:'flex',alignItems:'center',gap:4}}>
        <Clock size={12} color={C.sub}/>
        <span style={{color:C.sub,fontSize:12}}>{time} min</span>
      </div>
    </div>
  )
}

function Badge({ text }) {
  if (!text) return null
  return <span style={{background:'rgba(30,58,138,0.12)',color:C.primary,fontSize:10,fontWeight:600,padding:'3px 8px',borderRadius:4,letterSpacing:0.3}}>{text.toUpperCase()}</span>
}

function Btn({ children, onClick, variant='primary', style={} }) {
  const base = {padding:'14px 20px',borderRadius:10,fontSize:14,fontWeight:600,cursor:'pointer',border:'none',letterSpacing:0.2,transition:'opacity 0.15s',display:'flex',alignItems:'center',justifyContent:'center',gap:8,...style}
  const variants = {
    primary: {background:C.primary,color:'#fff',boxShadow:'0 4px 20px rgba(30,58,138,0.25)'},
    ghost:   {background:'transparent',color:C.sub,border:`1px solid ${C.border}`},
    surface: {background:C.surface,color:C.text},
  }
  return <button style={{...base,...variants[variant]}} onClick={onClick} onMouseDown={e=>{e.currentTarget.style.opacity='0.8'}} onMouseUp={e=>{e.currentTarget.style.opacity='1'}}>{children}</button>
}

function IconBtn({ onClick, children }) {
  return (
    <button onClick={onClick} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:8,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
      {children}
    </button>
  )
}

function Divider() { return <div style={{height:1,background:C.border,margin:'4px 0'}} /> }

// ─── MAIN APP ─────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen]       = useState('splash')
  const [cart, setCart]           = useState([])
  const [coupon, setCoupon]       = useState(false)
  const [couponInput, setCouponInput] = useState('')
  const [dish, setDish]           = useState(DISHES[0])
  const [qty, setQty]             = useState(1)
  const [stars, setStars]         = useState(0)
  const [catF, setCatF]           = useState('All')
  const [trackStep, setTrackStep] = useState(2)
  const [secs, setSecs]           = useState(20 * 60)
  const [confetti, setConfetti]   = useState(false)
  const [staffOtp, setStaffOtp]   = useState('')
  const [staffOk, setStaffOk]     = useState(false)
  const [payMethod, setPayMethod] = useState('gpay')
  const [paying, setPaying]       = useState(false)
  const [otp, setOtp]             = useState(['','','',''])
  const [otpOk, setOtpOk]        = useState(false)
  const [skelDone, setSkelDone]   = useState(false)
  const [cartBounce, setCartBounce] = useState(false)
  const [notif, setNotif]         = useState(false)
  const [adminN, setAdminN]       = useState(0)
  const [feedDone, setFeedDone]   = useState(false)
  const [selTags, setSelTags]     = useState([])
  const [kStat, setKStat]         = useState({7750:'new',7749:'preparing',7748:'ready'})
  const [waN, setWaN]             = useState(1)
  const [histTab, setHistTab]     = useState('All')
  const [detailFrom, setDetailFrom] = useState('menu')
  const [pickupNow, setPickupNow] = useState(true)
  const otpRef = useRef([])

  const go = s => setScreen(s)
  const subT = cart.reduce((s,i)=>s+i.price*i.qty,0)
  const pack  = cart.length ? 15 : 0
  const gst   = subT * 0.05
  const disc  = coupon ? 50 : 0
  const total = subT + pack + gst - disc

  function addCart(d, q=1) {
    setCart(p=>{ const ex=p.find(i=>i.id===d.id); return ex ? p.map(i=>i.id===d.id?{...i,qty:i.qty+q}:i) : [...p,{...d,qty:q}] })
    setCartBounce(true); setTimeout(()=>setCartBounce(false),600)
  }
  function remCart(id) { setCart(p=>p.filter(i=>i.id!==id)) }
  function updQty(id,d) { setCart(p=>p.map(i=>i.id===id?{...i,qty:Math.max(1,i.qty+d)}:i)) }

  useEffect(()=>{
    if(screen!=='tracking') return
    setSecs(20*60); setTrackStep(2)
    const a=setInterval(()=>setSecs(c=>c>0?c-1:0),1000)
    const b=setInterval(()=>setTrackStep(s=>s<6?s+1:s),4000)
    const c=setTimeout(()=>{setNotif(true);setTimeout(()=>setNotif(false),3000)},2500)
    return ()=>{clearInterval(a);clearInterval(b);clearTimeout(c)}
  },[screen])

  useEffect(()=>{ if(screen!=='menu') return; setSkelDone(false); const t=setTimeout(()=>setSkelDone(true),1200); return ()=>clearTimeout(t) },[screen])
  useEffect(()=>{ if(screen!=='splash') return; const t=setTimeout(()=>go('onboarding'),2600); return ()=>clearTimeout(t) },[screen])
  useEffect(()=>{
    if(screen!=='admin') return; setAdminN(0)
    let n=0; const t=setInterval(()=>{n+=450;if(n>=24840){setAdminN(24840);clearInterval(t)}else setAdminN(n)},22)
    return ()=>clearInterval(t)
  },[screen])
  useEffect(()=>{
    if(screen!=='whatsapp') return; setWaN(1)
    const t=setInterval(()=>setWaN(s=>{if(s<4){return s+1}else{clearInterval(t);return s}}),1600)
    return ()=>clearInterval(t)
  },[screen])

  // Reset transient states when re-entering screens
  useEffect(()=>{
    if(screen==='otp')      { setOtp(['','','','']); setOtpOk(false) }
    if(screen==='staff')    { setStaffOtp(''); setStaffOk(false) }
    if(screen==='feedback') { setStars(0); setSelTags([]); setFeedDone(false) }
    if(screen==='payment')  { setPaying(false); setConfetti(false) }
  },[screen])

  const fmtT = () => { const m=Math.floor(secs/60).toString().padStart(2,'0'); const s=(secs%60).toString().padStart(2,'0'); return `${m}:${s}` }
  const dishes = catF==='All' ? DISHES : DISHES.filter(d=>d.cat===catF)
  const cartCount = cart.reduce((s,i)=>s+i.qty,0)

  // ── LAYOUT SHELL ─────────────────────────────────────────────
  function Shell({ children, back, backTo, title, right, noPad=false }) {
    return (
      <div style={{display:'flex',flexDirection:'column',height:'100%',background:C.bg}}>
        {(back||title) && (
          <div style={{display:'flex',alignItems:'center',gap:12,padding:'14px 16px',flexShrink:0,borderBottom:`1px solid ${C.border}`}}>
            {back && <IconBtn onClick={()=>go(backTo||'home')}><ArrowLeft size={18} color={C.text}/></IconBtn>}
            {title && <span style={{color:C.text,fontSize:16,fontWeight:700,flex:1}}>{title}</span>}
            {right}
          </div>
        )}
        <div className="scroll-area" style={{flex:1,padding:noPad?0:'0 16px 80px'}}>
          {children}
        </div>
      </div>
    )
  }

  // ── SCREENS ──────────────────────────────────────────────────

  function SplashScreen() {
    return (
      <div style={{height:'100%',background:'linear-gradient(160deg,#EEF2FF 0%,#DBEAFE 100%)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',position:'relative',overflow:'hidden'}}>
        {/* Decorative circles */}
        <div style={{position:'absolute',top:-80,right:-80,width:280,height:280,borderRadius:'50%',background:'rgba(30,58,138,0.08)'}}/>
        <div style={{position:'absolute',bottom:-60,left:-60,width:200,height:200,borderRadius:'50%',background:'rgba(217,119,6,0.1)'}}/>
        {[...Array(5)].map((_,i)=>(
          <div key={i} style={{position:'absolute',left:`${18+i*14}%`,bottom:'36%',width:4,height:4,borderRadius:'50%',background:'rgba(30,58,138,0.35)',animation:`steamUp ${1.6+i*0.25}s ease-out ${i*0.2}s infinite`}}/>
        ))}
        <motion.div initial={{scale:0.6,opacity:0}} animate={{scale:1,opacity:1}} transition={{...sp,delay:0.1}}>
          <div style={{width:88,height:88,borderRadius:24,background:'linear-gradient(145deg,#1E3A8A,#2563EB)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:40,marginBottom:28,boxShadow:'0 12px 40px rgba(30,58,138,0.35)'}}>
            🍛
          </div>
        </motion.div>
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.4}} style={{textAlign:'center'}}>
          <div style={{fontSize:28,fontWeight:800,color:C.text,letterSpacing:-0.5}}>Rayudu Gari</div>
          <div style={{fontSize:12,color:C.primary,fontWeight:600,letterSpacing:4,marginTop:4,textTransform:'uppercase'}}>Military Hotel</div>
          <div style={{color:C.sub,fontSize:13,marginTop:14,letterSpacing:0.3}}>Skip the queue. Order smart.</div>
        </motion.div>
        <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:1.2}} style={{position:'absolute',bottom:36,textAlign:'center'}}>
          <div style={{color:C.dim,fontSize:10,letterSpacing:1,textTransform:'uppercase'}}>Powered by Webresfolio</div>
          <div style={{display:'flex',gap:5,justifyContent:'center',marginTop:10}}>
            {[0,1,2].map(i=><div key={i} style={{width:i===0?18:5,height:3,borderRadius:2,background:i===0?C.primary:C.dim,transition:'all 0.3s'}}/>)}
          </div>
        </motion.div>
      </div>
    )
  }

  function OnboardingScreen() {
    const [slide,setSlide]=useState(0)
    const slides=[
      {icon:<AlertCircle size={48} color={C.primary}/>,title:'Skip the 34-Person Queue',sub:'Every day dozens wait for food. Our pre-order system means you arrive, scan, and walk out with your meal.'},
      {icon:<Smartphone size={48} color={C.primary}/>,title:'Order From Anywhere',sub:'Browse the full menu, customize your meal, and pay securely — before you even leave home.'},
      {icon:<CheckCircle size={48} color={C.primary}/>,title:'Collect with OTP',sub:'Your personal OTP ensures no mix-ups at the counter. Your food, your order, guaranteed.'},
    ]
    return (
      <div style={{height:'100%',background:C.bg,display:'flex',flexDirection:'column'}}>
        <AnimatePresence mode="wait">
          <motion.div key={slide} initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-30}} transition={{duration:0.28}} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'40px 32px'}}>
            <div style={{marginBottom:28}}>{slides[slide].icon}</div>
            <div style={{fontSize:22,fontWeight:800,color:C.text,textAlign:'center',marginBottom:12,letterSpacing:-0.3}}>{slides[slide].title}</div>
            <div style={{fontSize:14,color:C.sub,textAlign:'center',lineHeight:1.7}}>{slides[slide].sub}</div>
          </motion.div>
        </AnimatePresence>
        <div style={{padding:'0 24px 36px'}}>
          <div style={{display:'flex',justifyContent:'center',gap:6,marginBottom:20}}>
            {slides.map((_,i)=><div key={i} onClick={()=>setSlide(i)} style={{height:3,borderRadius:2,background:i===slide?C.primary:C.dim,width:i===slide?20:6,transition:'all 0.3s',cursor:'pointer'}}/>)}
          </div>
          <Btn onClick={()=>slide<2?setSlide(s=>s+1):go('login')} style={{width:'100%',padding:16}}>
            {slide<2?'Continue':'Get Started'} <ChevronRight size={16}/>
          </Btn>
          {slide<2 && <div onClick={()=>go('login')} style={{textAlign:'center',color:C.sub,fontSize:13,marginTop:14,cursor:'pointer'}}>Skip</div>}
        </div>
      </div>
    )
  }

  function LoginScreen() {
    const [ph,setPh]=useState('')
    return (
      <div style={{height:'100%',background:C.bg,display:'flex',flexDirection:'column',justifyContent:'center',padding:24}}>
        <motion.div {...fadeUp}>
          <div style={{marginBottom:36}}>
            <div style={{fontSize:26,fontWeight:800,color:C.text,marginBottom:6}}>Sign In</div>
            <div style={{fontSize:14,color:C.sub}}>Enter your mobile number to continue</div>
          </div>
          <div style={{marginBottom:24}}>
            <div style={{fontSize:12,color:C.sub,fontWeight:500,marginBottom:8,letterSpacing:0.5}}>MOBILE NUMBER</div>
            <div style={{display:'flex',alignItems:'center',gap:10,background:C.card,borderRadius:10,padding:'14px 16px',border:`1px solid ${C.border}`}}>
              <span style={{color:C.gold,fontWeight:600,fontSize:14}}>+91</span>
              <div style={{width:1,height:16,background:C.border}}/>
              <input value={ph} onChange={e=>setPh(e.target.value)} placeholder="98765 43210" maxLength={10} style={{background:'transparent',border:'none',outline:'none',color:C.text,flex:1,fontSize:15}}/>
            </div>
          </div>
          <Btn onClick={()=>{if(ph.replace(/\D/g,'').length>=10)go('otp')}} style={{width:'100%',padding:16,opacity:ph.replace(/\D/g,'').length>=10?1:0.6}}>Send OTP</Btn>
          {ph.length>0&&ph.replace(/\D/g,'').length<10&&<div style={{color:C.red,fontSize:12,marginTop:8,textAlign:'center'}}>Enter a valid 10-digit mobile number</div>}
          <div style={{textAlign:'center',color:C.dim,fontSize:12,marginTop:20,lineHeight:1.5}}>By continuing you agree to our Terms of Service and Privacy Policy</div>
        </motion.div>
      </div>
    )
  }

  function OTPScreen() {
    function inp(val,i) {
      const n=[...otp]; n[i]=val.slice(-1); setOtp(n)
      if(val&&i<3) otpRef.current[i+1]?.focus()
      if(n.join('')==='7429'){setTimeout(()=>{setOtpOk(true);setTimeout(()=>go('home'),1400)},250)}
    }
    return (
      <div style={{height:'100%',background:C.bg,display:'flex',flexDirection:'column',justifyContent:'center',padding:24}}>
        <motion.div {...fadeUp}>
          <div onClick={()=>go('login')} style={{display:'flex',alignItems:'center',gap:8,color:C.sub,fontSize:13,marginBottom:32,cursor:'pointer'}}>
            <ArrowLeft size={15}/> Back
          </div>
          <div style={{fontSize:26,fontWeight:800,color:C.text,marginBottom:6}}>Verify OTP</div>
          <div style={{fontSize:14,color:C.sub,marginBottom:36}}>Sent to +91 98765 43210</div>

          {otpOk ? (
            <motion.div initial={{scale:0.7,opacity:0}} animate={{scale:1,opacity:1}} transition={sp} style={{textAlign:'center',padding:'24px 0'}}>
              <svg width="64" height="64" viewBox="0 0 64 64" style={{margin:'0 auto 16px'}}>
                <circle cx="32" cy="32" r="29" fill="none" stroke={C.green} strokeWidth="3"/>
                <path d="M20 32 L28 40 L44 24" fill="none" stroke={C.green} strokeWidth="3" strokeLinecap="round" style={{strokeDasharray:60,animation:'strokeDraw 0.5s ease forwards'}}/>
              </svg>
              <div style={{color:C.green,fontSize:17,fontWeight:600}}>Verified!</div>
              <div style={{color:C.sub,fontSize:13,marginTop:4}}>Welcome back, Rahul</div>
            </motion.div>
          ) : (
            <>
              <div style={{display:'flex',gap:10,justifyContent:'center',marginBottom:28}}>
                {otp.map((v,i)=>(
                  <motion.input key={i} ref={el=>otpRef.current[i]=el}
                    initial={{y:16,opacity:0}} animate={{y:0,opacity:1}} transition={{delay:i*0.07}}
                    value={v} onChange={e=>inp(e.target.value,i)}
                    style={{width:58,height:58,borderRadius:10,background:C.card,border:`1.5px solid ${v?C.primary:C.border}`,color:C.text,fontSize:24,fontWeight:700,textAlign:'center',outline:'none',fontFamily:'monospace',transition:'border 0.2s'}}/>
                ))}
              </div>
              <div style={{color:C.dim,fontSize:12,textAlign:'center',marginBottom:24}}>Demo OTP: <span style={{color:C.gold,fontWeight:600}}>7429</span></div>
              <Btn onClick={()=>{if(otp.join('')==='7429'){setOtpOk(true);setTimeout(()=>go('home'),1400)}}} style={{width:'100%',padding:16}}>Verify</Btn>
            </>
          )}
        </motion.div>
      </div>
    )
  }

  function HomeScreen() {
    const [ci,setCi]=useState(0)
    useEffect(()=>{const t=setInterval(()=>setCi(i=>(i+1)%3),3500);return()=>clearInterval(t)},[])
    const banners=[
      {line1:'Skip the Queue',line2:'Order ahead, collect in 5 min',tag:'LIVE'},
      {line1:"Today's Special",line2:'Mutton Biryani · Chef Raju',tag:'LIMITED'},
      {line1:'Gold Member',line2:`${USER.points} pts · ${500-USER.points} to Platinum`,tag:'REWARD'},
    ]
    return (
      <div style={{display:'flex',flexDirection:'column',height:'100%',background:C.bg}}>
        {/* Header */}
        <div style={{padding:'16px 16px 12px',display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0}}>
          <div>
            <div style={{color:C.sub,fontSize:12,marginBottom:2}}>{new Date().getHours()<12?'Good Morning':new Date().getHours()<17?'Good Afternoon':'Good Evening'}</div>
            <div style={{color:C.text,fontSize:18,fontWeight:800}}>Hey, Rahul 👋</div>
          </div>
          <div style={{display:'flex',gap:8}}>
            <div style={{position:'relative'}}>
              <IconBtn onClick={()=>go('cart')}>
                <ShoppingCart size={18} color={C.text}/>
                {cartCount>0&&(
                  <motion.div animate={cartBounce?{scale:[1,1.4,0.9,1]}:{}} transition={{duration:0.4}} style={{position:'absolute',top:-5,right:-5,background:C.primary,color:'#fff',fontSize:9,fontWeight:700,width:15,height:15,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center'}}>
                    {cartCount}
                  </motion.div>
                )}
              </IconBtn>
            </div>
            <IconBtn onClick={()=>go('profile')}><User size={18} color={C.text}/></IconBtn>
          </div>
        </div>

        {/* Queue alert */}
        <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} style={{margin:'0 16px 14px',background:'rgba(239,68,68,0.06)',border:'1px solid rgba(239,68,68,0.15)',borderRadius:8,padding:'10px 14px',display:'flex',alignItems:'center',gap:10}}>
          <div style={{width:6,height:6,borderRadius:'50%',background:C.red,animation:'pulse 1s infinite',flexShrink:0}}/>
          <span style={{color:C.red,fontSize:13,fontWeight:600}}>Live: </span>
          <span style={{color:C.sub,fontSize:13,flex:1}}>34 people in queue right now</span>
          <span onClick={()=>go('menu')} style={{color:C.primary,fontSize:12,fontWeight:600,cursor:'pointer',whiteSpace:'nowrap'}}>Order Now</span>
        </motion.div>

        <div className="scroll-area" style={{flex:1,paddingBottom:80}}>
          {/* Search */}
          <div onClick={()=>go('menu')} style={{margin:'0 16px 20px',background:C.card,borderRadius:10,padding:'11px 14px',display:'flex',alignItems:'center',gap:10,border:`1px solid ${C.border}`,cursor:'pointer'}}>
            <Search size={15} color={C.dim}/>
            <span style={{color:C.dim,fontSize:14}}>Search dishes...</span>
          </div>

          {/* Banner */}
          <div style={{margin:'0 16px 20px'}}>
            <AnimatePresence mode="wait">
              <motion.div key={ci} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:0.4}} style={{background:C.card,borderRadius:12,padding:20,border:`1px solid ${C.border}`,position:'relative',overflow:'hidden'}}>
                <div style={{position:'absolute',top:0,right:0,bottom:0,width:3,background:C.primary,borderRadius:'0 12px 12px 0'}}/>
                <div style={{display:'inline-block',background:'rgba(30,58,138,0.12)',color:C.primary,fontSize:10,fontWeight:700,padding:'3px 8px',borderRadius:4,letterSpacing:1,marginBottom:10}}>{banners[ci].tag}</div>
                <div style={{color:C.text,fontSize:18,fontWeight:800,marginBottom:4}}>{banners[ci].line1}</div>
                <div style={{color:C.sub,fontSize:13}}>{banners[ci].line2}</div>
              </motion.div>
            </AnimatePresence>
            <div style={{display:'flex',gap:5,justifyContent:'center',marginTop:10}}>
              {banners.map((_,i)=><div key={i} style={{width:i===ci?16:4,height:3,borderRadius:2,background:i===ci?C.primary:C.dim,transition:'all 0.3s'}}/>)}
            </div>
          </div>

          {/* Categories */}
          <div style={{display:'flex',gap:8,overflowX:'auto',scrollbarWidth:'none',padding:'0 16px',marginBottom:20}}>
            {CATS.map(c=>(
              <button key={c} onClick={()=>setCatF(c)} style={{flexShrink:0,padding:'7px 16px',borderRadius:6,border:`1px solid ${catF===c?C.primary:C.border}`,background:catF===c?'rgba(30,58,138,0.1)':'transparent',color:catF===c?C.primary:C.sub,fontSize:13,fontWeight:catF===c?600:400,cursor:'pointer',transition:'all 0.2s'}}>
                {c}
              </button>
            ))}
          </div>

          {/* Section heading */}
          <div style={{padding:'0 16px',display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
            <span style={{color:C.text,fontSize:15,fontWeight:700}}>Popular Dishes</span>
            <span onClick={()=>go('menu')} style={{color:C.primary,fontSize:13,cursor:'pointer'}}>See all</span>
          </div>

          {/* Dish cards */}
          <div style={{padding:'0 16px',display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:20}}>
            {dishes.map((d,i)=>(
              <motion.div key={d.id} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}} onClick={()=>{setDish(d);setQty(1);setDetailFrom('home');go('detail')}} style={{background:C.card,borderRadius:10,overflow:'hidden',cursor:'pointer',border:`1px solid ${C.border}`}}>
                <div style={{height:90,background:d.bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:36,position:'relative'}}>
                  {d.emoji}
                  {d.badge&&<div style={{position:'absolute',top:8,left:8,background:'rgba(0,0,0,0.6)',borderRadius:4,padding:'2px 6px'}}>
                    <span style={{color:C.gold,fontSize:9,fontWeight:700,letterSpacing:0.5}}>{d.badge.toUpperCase()}</span>
                  </div>}
                </div>
                <div style={{padding:'10px 10px 12px'}}>
                  <div style={{color:C.text,fontSize:12,fontWeight:600,lineHeight:1.35,marginBottom:6}}>{d.name}</div>
                  <div style={{display:'flex',alignItems:'center',gap:4,marginBottom:8}}>
                    <Star size={10} fill={C.gold} color={C.gold}/>
                    <span style={{color:C.sub,fontSize:11}}>{d.rating}</span>
                    <span style={{color:C.dim,fontSize:11}}>· {d.time}m</span>
                  </div>
                  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                    <span style={{color:C.text,fontSize:14,fontWeight:700}}>{fmt(d.price)}</span>
                    <button onClick={e=>{e.stopPropagation();addCart(d)}} style={{background:C.primary,border:'none',borderRadius:6,width:26,height:26,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer'}}>
                      <Plus size={13} color="#fff"/>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Chef's pick */}
          <div style={{padding:'0 16px'}}>
            <div style={{fontSize:15,fontWeight:700,color:C.text,marginBottom:12}}>Chef's Pick</div>
            <motion.div onClick={()=>{setDish(DISHES[0]);setQty(1);setDetailFrom('home');go('detail')}} initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.25}} style={{background:C.card,borderRadius:12,overflow:'hidden',border:`1px solid ${C.border}`,cursor:'pointer',display:'flex',gap:14,padding:14}}>
              <div style={{width:72,height:72,background:DISHES[0].bg,borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',fontSize:30,flexShrink:0}}>{DISHES[0].emoji}</div>
              <div style={{flex:1}}>
                <div style={{display:'flex',gap:6,marginBottom:6}}>
                  <Badge text={DISHES[0].badge}/>
                </div>
                <div style={{color:C.text,fontSize:14,fontWeight:600,lineHeight:1.3,marginBottom:6}}>{DISHES[0].name}</div>
                <RatingRow rating={DISHES[0].rating} reviews={DISHES[0].reviews} time={DISHES[0].time}/>
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:10}}>
                  <span style={{color:C.text,fontSize:16,fontWeight:800}}>{fmt(DISHES[0].price)}</span>
                  <button onClick={e=>{e.stopPropagation();addCart(DISHES[0])}} style={{background:C.primary,border:'none',borderRadius:7,padding:'7px 16px',color:'#fff',fontSize:12,fontWeight:600,cursor:'pointer'}}>Add</button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
        <BottomNav active="home"/>
      </div>
    )
  }

  function MenuScreen() {
    return (
      <Shell back backTo="home" title="Menu" noPad
        right={
          <div style={{position:'relative',marginLeft:'auto'}}>
            <IconBtn onClick={()=>go('cart')}><ShoppingCart size={18} color={C.text}/></IconBtn>
            {cartCount>0&&<div style={{position:'absolute',top:-4,right:-4,background:C.primary,color:'#fff',fontSize:9,fontWeight:700,width:14,height:14,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center'}}>{cartCount}</div>}
          </div>
        }>
        <div style={{borderBottom:`1px solid ${C.border}`,display:'flex',overflowX:'auto',scrollbarWidth:'none',marginBottom:0,paddingLeft:4}}>
          {CATS.map(c=>(
            <button key={c} onClick={()=>setCatF(c)} style={{flexShrink:0,padding:'12px 16px',border:'none',background:'transparent',color:catF===c?C.primary:C.sub,fontSize:14,fontWeight:catF===c?700:400,cursor:'pointer',borderBottom:`2px solid ${catF===c?C.primary:'transparent'}`,transition:'all 0.2s'}}>
              {c}
            </button>
          ))}
        </div>
        <div style={{padding:'14px 16px 80px'}}>
          {!skelDone ? [...Array(3)].map((_,i)=>(
            <div key={i} style={{display:'flex',gap:12,marginBottom:14,padding:'14px',background:C.card,borderRadius:10,border:`1px solid ${C.border}`}}>
              <div className="skel" style={{width:72,height:72,flexShrink:0}}/>
              <div style={{flex:1}}><div className="skel" style={{height:13,width:'65%',marginBottom:8}}/><div className="skel" style={{height:10,width:'40%',marginBottom:10}}/><div className="skel" style={{height:14,width:'28%'}}/></div>
            </div>
          )) : dishes.map((d,i)=>(
            <motion.div key={d.id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.04}} onClick={()=>{setDish(d);setQty(1);setDetailFrom('menu');go('detail')}} style={{display:'flex',gap:12,marginBottom:10,background:C.card,borderRadius:10,border:`1px solid ${C.border}`,cursor:'pointer',overflow:'hidden'}}>
              <div style={{width:84,height:84,background:d.bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:30,flexShrink:0}}>{d.emoji}</div>
              <div style={{flex:1,padding:'12px 14px 12px 0'}}>
                {d.badge&&<Badge text={d.badge}/>}
                <div style={{color:C.text,fontSize:13,fontWeight:600,lineHeight:1.3,marginTop:d.badge?6:0,marginBottom:5}}>{d.name}</div>
                <RatingRow rating={d.rating} reviews={d.reviews} time={d.time}/>
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:10}}>
                  <span style={{color:C.text,fontSize:15,fontWeight:700}}>{fmt(d.price)}</span>
                  <button onClick={e=>{e.stopPropagation();addCart(d)}} style={{background:C.primary,border:'none',borderRadius:6,padding:'6px 14px',color:'#fff',fontSize:12,fontWeight:600,cursor:'pointer'}}>+ Add</button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Shell>
    )
  }

  function DetailScreen() {
    const d=dish
    return (
      <div style={{display:'flex',flexDirection:'column',height:'100%',background:C.bg}}>
        <div style={{position:'relative',flexShrink:0}}>
          <div style={{height:220,background:d.bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:80,position:'relative'}}>
            {d.emoji}
            <div style={{position:'absolute',inset:0,background:'linear-gradient(to bottom,transparent 55%,#0A0A0A)'}}/>
          </div>
          <button onClick={()=>go(detailFrom)} style={{position:'absolute',top:14,left:14,background:'rgba(0,0,0,0.6)',border:'none',borderRadius:8,padding:8,cursor:'pointer',backdropFilter:'blur(8px)'}}>
            <ArrowLeft size={18} color="#fff"/>
          </button>
          {d.badge&&<div style={{position:'absolute',top:14,right:14,background:'rgba(0,0,0,0.7)',borderRadius:6,padding:'5px 10px',backdropFilter:'blur(8px)'}}>
            <span style={{color:C.gold,fontSize:11,fontWeight:700,letterSpacing:0.5}}>{d.badge.toUpperCase()}</span>
          </div>}
        </div>
        <div className="scroll-area" style={{flex:1,padding:'16px 16px 0'}}>
          <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}>
            <div style={{fontSize:20,fontWeight:800,color:C.text,marginBottom:10}}>{d.name}</div>
            <RatingRow rating={d.rating} reviews={d.reviews} time={d.time}/>
            <Divider/>
            <div style={{background:C.card,borderRadius:10,padding:16,border:`1px solid ${C.border}`,marginBottom:16}}>
              <div style={{color:C.sub,fontSize:12,fontWeight:500,marginBottom:12,letterSpacing:0.5}}>QUANTITY</div>
              <div style={{display:'flex',alignItems:'center',gap:16}}>
                <button onClick={()=>setQty(q=>Math.max(1,q-1))} style={{width:36,height:36,borderRadius:8,background:C.surface,border:`1px solid ${C.border}`,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
                  <Minus size={14} color={C.text}/>
                </button>
                <span style={{color:C.text,fontSize:20,fontWeight:700,minWidth:20,textAlign:'center'}}>{qty}</span>
                <button onClick={()=>setQty(q=>q+1)} style={{width:36,height:36,borderRadius:8,background:C.primary,border:'none',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>
                  <Plus size={14} color="#fff"/>
                </button>
                <span style={{color:C.text,fontSize:18,fontWeight:700,marginLeft:'auto'}}>{fmt(d.price*qty)}</span>
              </div>
            </div>
          </motion.div>
        </div>
        <div style={{padding:16,flexShrink:0,borderTop:`1px solid ${C.border}`}}>
          <Btn onClick={()=>{addCart(d,qty);go('cart')}} style={{width:'100%',padding:16}}>
            <ShoppingCart size={16}/>Add to Cart · {fmt(d.price*qty)}
          </Btn>
        </div>
      </div>
    )
  }

  function CartScreen() {
    return (
      <Shell back backTo="home" title={`Cart (${cartCount})`} noPad>
        {cart.length===0 ? (
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'60%',padding:32}}>
            <ShoppingCart size={48} color={C.dim} style={{marginBottom:16}}/>
            <div style={{color:C.sub,fontSize:15,marginBottom:20}}>Your cart is empty</div>
            <Btn onClick={()=>go('menu')}>Browse Menu</Btn>
          </div>
        ) : (
          <div style={{padding:'0 16px 100px'}}>
            <div style={{paddingTop:16}}>
              <AnimatePresence>
                {cart.map((item,i)=>(
                  <motion.div key={item.id} initial={{opacity:0,x:-12}} animate={{opacity:1,x:0}} exit={{opacity:0,x:40}} transition={{delay:i*0.04}} style={{display:'flex',gap:12,background:C.card,borderRadius:10,padding:12,marginBottom:10,border:`1px solid ${C.border}`}}>
                    <div style={{width:60,height:60,background:item.bg,borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,flexShrink:0}}>{item.emoji}</div>
                    <div style={{flex:1}}>
                      <div style={{color:C.text,fontSize:13,fontWeight:600,marginBottom:4,lineHeight:1.3}}>{item.name}</div>
                      <div style={{color:C.sub,fontSize:13,marginBottom:10}}>{fmt(item.price)} each</div>
                      <div style={{display:'flex',alignItems:'center',gap:10}}>
                        <button onClick={()=>updQty(item.id,-1)} style={{width:28,height:28,borderRadius:6,background:C.surface,border:`1px solid ${C.border}`,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}><Minus size={11} color={C.text}/></button>
                        <span style={{color:C.text,fontSize:14,fontWeight:600}}>{item.qty}</span>
                        <button onClick={()=>updQty(item.id,1)} style={{width:28,height:28,borderRadius:6,background:C.primary,border:'none',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}><Plus size={11} color="#fff"/></button>
                        <span style={{marginLeft:'auto',color:C.text,fontSize:14,fontWeight:600}}>{fmt(item.price*item.qty)}</span>
                        <button onClick={()=>remCart(item.id)} style={{background:'rgba(239,68,68,0.08)',border:`1px solid rgba(239,68,68,0.15)`,borderRadius:6,padding:'5px 7px',cursor:'pointer'}}><X size={12} color={C.red}/></button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Coupon */}
              <div style={{background:C.card,borderRadius:10,padding:'12px 14px',marginBottom:10,border:`1px solid ${C.border}`,display:'flex',gap:10,alignItems:'center'}}>
                <Tag size={14} color={coupon?C.green:C.dim}/>
                <input value={couponInput} onChange={e=>setCouponInput(e.target.value.toUpperCase())} placeholder="Coupon code" style={{background:'transparent',border:'none',outline:'none',color:C.text,flex:1,fontSize:14}}/>
                <button onClick={()=>{if(couponInput==='RAYUDU10')setCoupon(true)}} style={{background:coupon?'rgba(34,197,94,0.1)':'rgba(30,58,138,0.1)',border:`1px solid ${coupon?C.green:C.primary}`,borderRadius:6,padding:'6px 12px',color:coupon?C.green:C.primary,fontSize:12,fontWeight:600,cursor:'pointer'}}>
                  {coupon?'Applied ✓':'Apply'}
                </button>
              </div>
              {coupon&&<div style={{color:C.green,fontSize:12,marginBottom:10,paddingLeft:2}}>RAYUDU10 — You save ₹50</div>}

              {/* Bill */}
              <div style={{background:C.card,borderRadius:10,padding:16,border:`1px solid ${C.border}`,marginBottom:16}}>
                <div style={{color:C.sub,fontSize:11,fontWeight:600,letterSpacing:0.5,marginBottom:12}}>BILL SUMMARY</div>
                {[['Subtotal',fmt(subT)],['Packing',fmt(pack)],['GST 5%',fmt(gst)],coupon?['Coupon Discount','-₹50']:null].filter(Boolean).map(([k,v])=>(
                  <div key={k} style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
                    <span style={{color:C.sub,fontSize:13}}>{k}</span>
                    <span style={{color:v.startsWith('-')?C.green:C.sub,fontSize:13}}>{v}</span>
                  </div>
                ))}
                <Divider/>
                <div style={{display:'flex',justifyContent:'space-between',paddingTop:10}}>
                  <span style={{color:C.text,fontSize:15,fontWeight:700}}>Total</span>
                  <span style={{color:C.text,fontSize:16,fontWeight:800}}>{fmt(total)}</span>
                </div>
              </div>

              <Btn onClick={()=>go('checkout')} style={{width:'100%',padding:16}}>
                Checkout · {fmt(total)}
              </Btn>
            </div>
          </div>
        )}
        <BottomNav active="cart"/>
      </Shell>
    )
  }

  function CheckoutScreen() {
    return (
      <Shell back backTo="cart" title="Checkout">
        <div style={{paddingTop:16}}>
          {/* Customer */}
          <motion.div {...fadeUp} style={{background:C.card,borderRadius:10,padding:16,marginBottom:10,border:`1px solid ${C.border}`,display:'flex',gap:12,alignItems:'center'}}>
            <div style={{width:42,height:42,borderRadius:10,background:C.surface,display:'flex',alignItems:'center',justifyContent:'center'}}><User size={18} color={C.sub}/></div>
            <div><div style={{color:C.text,fontSize:14,fontWeight:600}}>{USER.name}</div><div style={{color:C.sub,fontSize:13,marginTop:2}}>{USER.phone}</div></div>
            <span style={{marginLeft:'auto',color:C.primary,fontSize:12,cursor:'pointer'}}>Edit</span>
          </motion.div>

          {/* Pickup time */}
          <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:0.08}} style={{background:C.card,borderRadius:10,padding:16,marginBottom:10,border:`1px solid ${C.border}`}}>
            <div style={{color:C.sub,fontSize:11,fontWeight:600,letterSpacing:0.5,marginBottom:10}}>PICKUP TIME</div>
            <div style={{display:'flex',gap:8}}>
              {[['Pickup Now (~20 min)',true],['Schedule Later',false]].map(([t,val],i)=>(
                <div key={i} onClick={()=>setPickupNow(val)} style={{flex:1,padding:'10px 12px',borderRadius:8,border:`1.5px solid ${pickupNow===val?C.green:C.border}`,background:pickupNow===val?'rgba(34,197,94,0.06)':'transparent',textAlign:'center',cursor:'pointer',transition:'all 0.2s'}}>
                  <div style={{color:pickupNow===val?C.green:C.sub,fontSize:12,fontWeight:pickupNow===val?600:400}}>{t}</div>
                </div>
              ))}
            </div>
            {!pickupNow&&<div style={{color:C.sub,fontSize:12,marginTop:10,padding:'8px 12px',background:C.surface,borderRadius:6}}>Schedule feature coming soon — placing as immediate order</div>}
          </motion.div>

          {/* Loyalty */}
          <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:0.12}} style={{background:C.card,borderRadius:10,padding:14,marginBottom:10,border:`1px solid ${C.border}`,display:'flex',alignItems:'center',gap:12}}>
            <Crown size={16} color={C.gold}/>
            <div><div style={{color:C.text,fontSize:13,fontWeight:600}}>Loyalty Points</div><div style={{color:C.sub,fontSize:12,marginTop:2}}>{USER.points} pts available · 100 pts = ₹10</div></div>
            <span style={{marginLeft:'auto',color:C.gold,fontSize:12,fontWeight:600,cursor:'pointer'}}>Apply</span>
          </motion.div>

          {/* Summary */}
          <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:0.16}} style={{background:C.card,borderRadius:10,padding:16,marginBottom:20,border:`1px solid ${C.border}`}}>
            <div style={{color:C.sub,fontSize:11,fontWeight:600,letterSpacing:0.5,marginBottom:12}}>ORDER SUMMARY</div>
            {cart.map(i=>(
              <div key={i.id} style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
                <span style={{color:C.sub,fontSize:13}}>{i.name} ×{i.qty}</span>
                <span style={{color:C.sub,fontSize:13}}>{fmt(i.price*i.qty)}</span>
              </div>
            ))}
            <Divider/>
            <div style={{display:'flex',justifyContent:'space-between',paddingTop:10}}>
              <span style={{color:C.text,fontSize:14,fontWeight:700}}>Total</span>
              <span style={{color:C.text,fontSize:15,fontWeight:800}}>{fmt(total)}</span>
            </div>
          </motion.div>

          <Btn onClick={()=>go('payment')} style={{width:'100%',padding:16}}>Pay {fmt(total)}</Btn>
        </div>
      </Shell>
    )
  }

  function PaymentScreen() {
    const methods=[
      {id:'gpay',label:'Google Pay',sub:'UPI · Instant',icon:<Smartphone size={20} color={C.text}/>},
      {id:'phonepe',label:'PhonePe',sub:'UPI · Instant',icon:<Smartphone size={20} color={C.text}/>},
      {id:'card',label:'Credit / Debit Card',sub:'Visa · Mastercard',icon:<CreditCard size={20} color={C.text}/>},
      {id:'wallet',label:'Paytm Wallet',sub:'Balance: ₹240',icon:<Wallet size={20} color={C.text}/>},
    ]
    function pay(){
      setPaying(true)
      setTimeout(()=>{setPaying(false);setConfetti(true);setTimeout(()=>{setConfetti(false);go('tracking')},2200)},1800)
    }
    return (
      <div style={{display:'flex',flexDirection:'column',height:'100%',background:C.bg,position:'relative'}}>
        {confetti&&(
          <div style={{position:'fixed',inset:0,pointerEvents:'none',zIndex:100,overflow:'hidden'}}>
            {[...Array(50)].map((_,i)=>(
              <div key={i} style={{position:'absolute',top:'-8px',left:`${Math.random()*100}%`,width:6,height:6,borderRadius:Math.random()>.5?'50%':'2px',background:[C.primary,C.gold,'#fff',C.green,'#FB923C'][i%5],animation:`confetti ${1.4+Math.random()}s ease ${Math.random()*.7}s forwards`}}/>
            ))}
          </div>
        )}

        <div style={{padding:'14px 16px',display:'flex',alignItems:'center',gap:12,borderBottom:`1px solid ${C.border}`,flexShrink:0}}>
          <IconBtn onClick={()=>go('checkout')}><ArrowLeft size={18} color={C.text}/></IconBtn>
          <span style={{color:C.text,fontSize:16,fontWeight:700}}>Payment</span>
        </div>

        <div className="scroll-area" style={{flex:1,padding:'0 16px 20px'}}>
          <div style={{textAlign:'center',padding:'24px 0 28px'}}>
            <div style={{color:C.sub,fontSize:13,marginBottom:8}}>Amount to Pay</div>
            <div style={{fontSize:44,fontWeight:900,color:C.text}}>{fmt(total)}</div>
            <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:6,marginTop:10}}>
              <Shield size={12} color={C.green}/>
              <span style={{color:C.sub,fontSize:12}}>Secured Payment</span>
            </div>
          </div>

          <div style={{color:C.sub,fontSize:11,fontWeight:600,letterSpacing:0.5,marginBottom:12}}>SELECT PAYMENT METHOD</div>
          {methods.map((m,i)=>(
            <motion.div key={m.id} initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} transition={{delay:i*0.06}} onClick={()=>setPayMethod(m.id)} style={{display:'flex',alignItems:'center',gap:14,background:C.card,borderRadius:10,padding:'13px 14px',marginBottom:8,border:`1.5px solid ${payMethod===m.id?C.primary:C.border}`,cursor:'pointer',transition:'border 0.2s',background:payMethod===m.id?'rgba(30,58,138,0.04)':C.card}}>
              <div style={{width:36,height:36,background:C.surface,borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center'}}>{m.icon}</div>
              <div style={{flex:1}}><div style={{color:C.text,fontSize:14,fontWeight:600}}>{m.label}</div><div style={{color:C.sub,fontSize:12,marginTop:1}}>{m.sub}</div></div>
              <div style={{width:18,height:18,borderRadius:'50%',border:`1.5px solid ${payMethod===m.id?C.primary:C.dim}`,display:'flex',alignItems:'center',justifyContent:'center'}}>
                {payMethod===m.id&&<div style={{width:8,height:8,borderRadius:'50%',background:C.primary}}/>}
              </div>
            </motion.div>
          ))}
        </div>

        <div style={{padding:16,flexShrink:0,borderTop:`1px solid ${C.border}`}}>
          <Btn onClick={pay} style={{width:'100%',padding:16}}>
            {paying?<><div style={{width:16,height:16,border:`2px solid rgba(255,255,255,0.3)`,borderTopColor:'#fff',borderRadius:'50%',animation:'spin 0.7s linear infinite'}}/>Processing...</>:`Pay ${fmt(total)}`}
          </Btn>
        </div>
      </div>
    )
  }

  function TrackingScreen() {
    const steps=['Order Received','Accepted by Kitchen','Chef Raju Preparing','Cooking in Progress','Packing Your Order','Ready for Pickup','Collected']
    return (
      <div style={{display:'flex',flexDirection:'column',height:'100%',background:C.bg}}>
        <AnimatePresence>
          {notif&&(
            <motion.div initial={{y:-60,opacity:0}} animate={{y:0,opacity:1}} exit={{y:-60,opacity:0}} style={{position:'fixed',top:12,left:12,right:12,zIndex:50,background:C.card,borderRadius:10,padding:'12px 16px',border:`1px solid ${C.border}`,display:'flex',gap:10,alignItems:'center',boxShadow:'0 8px 24px rgba(0,0,0,0.5)'}}>
              <Bell size={14} color={C.primary}/>
              <div><div style={{color:C.text,fontSize:13,fontWeight:600}}>Kitchen Update</div><div style={{color:C.sub,fontSize:12}}>Chef Raju started your order</div></div>
            </motion.div>
          )}
        </AnimatePresence>

        <div style={{padding:'14px 16px',display:'flex',alignItems:'center',gap:12,borderBottom:`1px solid ${C.border}`,flexShrink:0}}>
          <IconBtn onClick={()=>go('home')}><ArrowLeft size={18} color={C.text}/></IconBtn>
          <span style={{color:C.text,fontSize:16,fontWeight:700}}>Live Tracking</span>
          <div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:6}}>
            <div style={{width:6,height:6,borderRadius:'50%',background:C.green,animation:'pulse 1s infinite'}}/>
            <span style={{color:C.green,fontSize:12}}>Live</span>
          </div>
        </div>

        <div className="scroll-area" style={{flex:1,padding:'16px 16px 80px'}}>
          {/* Countdown */}
          <motion.div {...fadeUp} style={{background:C.card,borderRadius:12,padding:24,marginBottom:16,border:`1px solid ${C.border}`,textAlign:'center'}}>
            <div style={{color:C.sub,fontSize:12,letterSpacing:0.5,marginBottom:12}}>ORDER {ORDER.id} · ESTIMATED WAIT</div>
            <div style={{fontSize:52,fontWeight:900,color:C.text,fontFamily:'monospace',letterSpacing:4}}>{fmtT()}</div>
            <div style={{color:C.sub,fontSize:12,marginTop:10}}>minutes remaining</div>
          </motion.div>

          {/* Chef */}
          <div style={{background:C.card,borderRadius:10,padding:14,marginBottom:20,border:`1px solid ${C.border}`,display:'flex',gap:12,alignItems:'center'}}>
            <div style={{width:40,height:40,borderRadius:10,background:C.surface,display:'flex',alignItems:'center',justifyContent:'center'}}><ChefHat size={18} color={C.sub}/></div>
            <div><div style={{color:C.text,fontSize:14,fontWeight:600}}>Chef Raju</div><div style={{color:C.sub,fontSize:12,marginTop:2}}>Preparing your order</div></div>
          </div>

          {/* Timeline */}
          {steps.map((s,i)=>{
            const done=i<trackStep, active=i===trackStep
            return (
              <motion.div key={i} initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} transition={{delay:i*0.04}} style={{display:'flex',gap:14,alignItems:'flex-start',marginBottom:i<steps.length-1?20:0}}>
                <div style={{display:'flex',flexDirection:'column',alignItems:'center',width:24}}>
                  <motion.div animate={active?{scale:[1,1.15,1]}:{}} transition={{repeat:Infinity,duration:1.8}} style={{width:22,height:22,borderRadius:'50%',background:done?C.green:active?C.primary:C.surface,border:`1.5px solid ${done?C.green:active?C.primary:C.dim}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,transition:'all 0.4s'}}>
                    {done?<Check size={11} color="#fff"/>:active?<div style={{width:6,height:6,borderRadius:'50%',background:'#fff'}}/>:null}
                  </motion.div>
                  {i<steps.length-1&&<div style={{width:1.5,height:18,background:done?C.green:C.surface,marginTop:4,transition:'background 0.4s'}}/>}
                </div>
                <div style={{paddingTop:1}}>
                  <div style={{color:done?C.green:active?C.text:C.dim,fontSize:13,fontWeight:done||active?600:400,transition:'all 0.4s'}}>{s}</div>
                  {active&&<div style={{color:C.sub,fontSize:11,marginTop:3}}>In progress...</div>}
                </div>
              </motion.div>
            )
          })}

          {trackStep>=5&&(
            <div style={{marginTop:24}}>
              <Btn onClick={()=>go('ready')} style={{width:'100%',padding:14}}>
                View Pickup OTP <ChevronRight size={16}/>
              </Btn>
            </div>
          )}
        </div>
      </div>
    )
  }

  function ReadyScreen() {
    return (
      <div className="scroll-area" style={{height:'100%',background:C.bg,padding:24,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
        <motion.div initial={{scale:0.85,opacity:0}} animate={{scale:1,opacity:1}} transition={sp} style={{width:'100%',textAlign:'center'}}>
          <CheckCircle size={52} color={C.green} style={{margin:'0 auto 16px'}}/>
          <div style={{fontSize:22,fontWeight:800,color:C.text,marginBottom:6}}>Order Ready!</div>
          <div style={{color:C.sub,fontSize:14,marginBottom:32}}>Show this OTP at the counter to collect</div>

          <motion.div animate={{boxShadow:['0 0 0px rgba(30,58,138,0)',`0 0 30px rgba(30,58,138,0.25)`,`0 0 0px rgba(30,58,138,0)`]}} transition={{repeat:Infinity,duration:2.5}} style={{background:C.card,borderRadius:14,padding:28,marginBottom:24,border:`1px solid rgba(217,119,6,0.25)`}}>
            <div style={{color:C.sub,fontSize:11,letterSpacing:1,marginBottom:14}}>YOUR PICKUP OTP</div>
            <div style={{display:'flex',gap:10,justifyContent:'center'}}>
              {ORDER.otp.split('').map((d,i)=>(
                <motion.div key={i} initial={{y:-12,opacity:0}} animate={{y:0,opacity:1}} transition={{delay:i*0.08,...sp}} style={{width:56,height:68,background:C.surface,borderRadius:10,border:`1.5px solid rgba(30,58,138,0.25)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,fontWeight:800,color:C.gold,fontFamily:'monospace'}}>
                  {d}
                </motion.div>
              ))}
            </div>
            <div style={{color:C.dim,fontSize:11,marginTop:16}}>Valid for 30 minutes</div>
          </motion.div>

          <div style={{background:C.card,borderRadius:10,padding:14,marginBottom:20,border:`1px solid ${C.border}`,textAlign:'left'}}>
            {cart.map(i=>(
              <div key={i.id} style={{display:'flex',justifyContent:'space-between',marginBottom:i<cart.length-1?8:0}}>
                <span style={{color:C.sub,fontSize:13}}>{i.name} ×{i.qty}</span>
                <span style={{color:C.text,fontSize:13,fontWeight:600}}>{fmt(i.price*i.qty)}</span>
              </div>
            ))}
          </div>

          <div style={{display:'flex',gap:10}}>
            <Btn variant="ghost" onClick={()=>go('staff')} style={{flex:1,padding:12}}>Staff View</Btn>
            <Btn onClick={()=>go('complete')} style={{flex:1,padding:12}}>Mark Collected</Btn>
          </div>
        </motion.div>
      </div>
    )
  }

  function StaffScreen() {
    return (
      <div style={{height:'100%',background:'#F7F7F7',padding:20,overflow:'auto'}}>
        <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24}}>
          <button onClick={()=>go('ready')} style={{background:'rgba(0,0,0,0.06)',border:'none',borderRadius:8,padding:8,cursor:'pointer'}}><ArrowLeft size={18} color="#333"/></button>
          <span style={{color:'#1A1A1A',fontSize:16,fontWeight:700}}>Counter Verification</span>
        </div>
        <div style={{background:'#fff',borderRadius:14,padding:22,boxShadow:'0 2px 12px rgba(0,0,0,0.06)'}}>
          <div style={{color:'#666',fontSize:12,fontWeight:500,marginBottom:8,letterSpacing:0.4}}>ENTER CUSTOMER OTP</div>
          <div style={{display:'flex',gap:10,marginBottom:16}}>
            <input value={staffOtp} onChange={e=>setStaffOtp(e.target.value)} maxLength={4} placeholder="• • • •" style={{flex:1,padding:'13px 14px',borderRadius:10,border:`1.5px solid ${staffOk?C.green:'#E0E0E0'}`,fontSize:20,fontWeight:700,textAlign:'center',fontFamily:'monospace',letterSpacing:10,outline:'none',transition:'border 0.2s'}}/>
            <button onClick={()=>{if(staffOtp==='7429')setStaffOk(true)}} style={{padding:'0 18px',borderRadius:10,background:C.primary,border:'none',color:'#fff',fontSize:13,fontWeight:600,cursor:'pointer'}}>Verify</button>
          </div>

          {staffOk&&(
            <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} style={{background:'rgba(34,197,94,0.06)',borderRadius:10,padding:16,border:'1.5px solid rgba(34,197,94,0.3)'}}>
              <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:12}}>
                <CheckCircle size={16} color={C.green}/>
                <span style={{color:'#1A1A1A',fontWeight:700,fontSize:14}}>OTP Verified</span>
              </div>
              {[['Customer','Rahul'],['Order',ORDER.id],['Total',fmt(total)]].map(([k,v])=>(
                <div key={k} style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
                  <span style={{color:'#888',fontSize:13}}>{k}</span>
                  <span style={{color:'#333',fontSize:13,fontWeight:600}}>{v}</span>
                </div>
              ))}
              <div style={{marginTop:8,marginBottom:14}}>{cart.map(i=><div key={i.id} style={{color:'#888',fontSize:12,marginBottom:2}}>· {i.name} ×{i.qty}</div>)}</div>
              <button onClick={()=>go('complete')} style={{width:'100%',padding:12,borderRadius:10,background:C.green,border:'none',color:'#fff',fontSize:14,fontWeight:600,cursor:'pointer'}}>
                Mark as Collected
              </button>
            </motion.div>
          )}
          {!staffOk&&<div style={{color:'#BBB',fontSize:12,textAlign:'center',marginTop:4}}>Demo: enter <strong style={{color:C.primary}}>7429</strong></div>}
        </div>
      </div>
    )
  }

  function CompleteScreen() {
    return (
      <div className="scroll-area" style={{height:'100%',background:C.bg,padding:20}}>
        <motion.div initial={{opacity:0}} animate={{opacity:1}} style={{textAlign:'center',marginBottom:24}}>
          <motion.div initial={{scale:0.6,opacity:0}} animate={{scale:1,opacity:1}} transition={{...sp,delay:0.1}}>
            <Award size={56} color={C.gold} style={{margin:'0 auto 14px'}}/>
          </motion.div>
          <div style={{fontSize:22,fontWeight:800,color:C.text,marginBottom:6}}>Thank You, Rahul!</div>
          <div style={{color:C.sub,fontSize:13,marginBottom:12}}>Order {ORDER.id} successfully collected</div>
          <motion.div initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}} transition={{delay:0.3}} style={{display:'inline-block',background:'rgba(201,148,10,0.1)',borderRadius:6,padding:'5px 14px',border:'1px solid rgba(217,119,6,0.25)'}}>
            <span style={{fontSize:13,fontWeight:600,color:C.gold}}>+25 Loyalty Points Earned</span>
          </motion.div>
        </motion.div>

        {/* Invoice */}
        <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.2}} style={{background:'#FAFAFA',borderRadius:14,padding:20,marginBottom:16}}>
          <div style={{textAlign:'center',marginBottom:16}}>
            <div style={{fontSize:15,fontWeight:800,color:'#1A1A1A'}}>Rayudu Gari Military Hotel</div>
            <div style={{color:'#888',fontSize:11,marginTop:3}}>Secunderabad · Tel: +91 40 2771 0000</div>
          </div>
          <div style={{borderTop:'1px dashed #DDD',marginBottom:12}}/>
          {[['Order ID',ORDER.id],['Date',new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})],['Time',ORDER.time],['Payment',{gpay:'UPI · Google Pay',phonepe:'UPI · PhonePe',card:'Credit/Debit Card',wallet:'Paytm Wallet'}[payMethod]||'UPI']].map(([k,v])=>(
            <div key={k} style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
              <span style={{color:'#888',fontSize:12}}>{k}</span>
              <span style={{color:'#333',fontSize:12,fontWeight:600}}>{v}</span>
            </div>
          ))}
          <div style={{borderTop:'1px dashed #DDD',margin:'12px 0'}}/>
          {cart.map(i=>(<div key={i.id} style={{display:'flex',justifyContent:'space-between',marginBottom:6}}><span style={{color:'#666',fontSize:12}}>{i.name} ×{i.qty}</span><span style={{color:'#333',fontSize:12}}>{fmt(i.price*i.qty)}</span></div>))}
          <div style={{borderTop:'1px dashed #DDD',margin:'8px 0'}}/>
          {[['Packing',fmt(pack)],['GST 5%',fmt(gst)],coupon?['Discount','-₹50']:null].filter(Boolean).map(([k,v])=>(
            <div key={k} style={{display:'flex',justifyContent:'space-between',marginBottom:4}}><span style={{color:'#AAA',fontSize:11}}>{k}</span><span style={{color:v.startsWith('-')?C.green:'#777',fontSize:11}}>{v}</span></div>
          ))}
          <div style={{display:'flex',justifyContent:'space-between',marginTop:10}}>
            <span style={{color:'#1A1A1A',fontSize:15,fontWeight:800}}>Total Paid</span>
            <span style={{color:C.primary,fontSize:16,fontWeight:900}}>{fmt(total)}</span>
          </div>
          <div style={{textAlign:'center',marginTop:14,color:'#CCC',fontSize:10}}>Powered by Webresfolio</div>
        </motion.div>

        <div style={{display:'flex',gap:10,marginBottom:12}}>
          <Btn variant="ghost" onClick={()=>window.print()} style={{flex:1,padding:12,gap:6}}><Download size={13}/>Invoice</Btn>
          <Btn variant="ghost" onClick={()=>window.open(`https://wa.me/?text=${encodeURIComponent(`Order ${ORDER.id} confirmed at Rayudu Gari Military Hotel. Total: ${fmt(total)}. Collect with OTP: ${ORDER.otp}`)}`,'_blank')} style={{flex:1,padding:12,gap:6,color:'#25D366',borderColor:'rgba(37,211,102,0.2)'}}><Share2 size={13}/>WhatsApp</Btn>
        </div>
        <Btn onClick={()=>go('feedback')} style={{width:'100%',padding:14}}>Rate Your Experience</Btn>
      </div>
    )
  }

  function FeedbackScreen() {
    const tags=['Delicious','Fresh & Hot','Quick Pickup','Great Packing','Will Return']
    return (
      <Shell back backTo="complete" title="Feedback">
        <div style={{paddingTop:16}}>
          {feedDone ? (
            <motion.div initial={{scale:0.85,opacity:0}} animate={{scale:1,opacity:1}} transition={sp} style={{textAlign:'center',padding:'48px 0'}}>
              <CheckCircle size={52} color={C.green} style={{margin:'0 auto 16px'}}/>
              <div style={{fontSize:20,fontWeight:700,color:C.text,marginBottom:8}}>Thank you, Rahul!</div>
              <div style={{color:C.sub,marginBottom:28}}>See you again soon</div>
              <Btn onClick={()=>go('home')}>Back to Home</Btn>
            </motion.div>
          ) : (
            <motion.div {...fadeUp}>
              <div style={{textAlign:'center',marginBottom:28}}>
                <div style={{color:C.sub,fontSize:14,marginBottom:20}}>How was your experience?</div>
                <div style={{display:'flex',gap:12,justifyContent:'center'}}>
                  {[1,2,3,4,5].map(i=>(
                    <motion.button key={i} whileTap={{scale:0.8}} onClick={()=>setStars(i)} style={{background:'transparent',border:'none',cursor:'pointer'}}>
                      <Star size={36} fill={i<=stars?C.gold:'none'} color={i<=stars?C.gold:C.dim}/>
                    </motion.button>
                  ))}
                </div>
              </div>
              <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:20}}>
                {tags.map(t=>(
                  <button key={t} onClick={()=>setSelTags(s=>s.includes(t)?s.filter(x=>x!==t):[...s,t])} style={{padding:'8px 14px',borderRadius:6,border:`1px solid ${selTags.includes(t)?C.primary:C.border}`,background:selTags.includes(t)?'rgba(30,58,138,0.08)':'transparent',color:selTags.includes(t)?C.primary:C.sub,fontSize:13,cursor:'pointer',transition:'all 0.2s'}}>
                    {t}
                  </button>
                ))}
              </div>
              <textarea placeholder="Any additional comments..." style={{width:'100%',background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:14,color:C.text,fontSize:14,resize:'none',height:80,outline:'none',marginBottom:20}}/>
              <Btn onClick={()=>setFeedDone(true)} style={{width:'100%',padding:14}}>Submit Feedback</Btn>
            </motion.div>
          )}
        </div>
      </Shell>
    )
  }

  function HistoryScreen() {
    const allOrders=[
      {id:'#RG-7749',date:'Today 8:22 PM',items:'Mutton Biryani + Combo',total:'₹488',status:'Completed',dish:DISHES[0]},
      {id:'#RG-7701',date:'Yesterday 1:15 PM',items:'Chicken Biryani ×2',total:'₹360',status:'Completed',dish:DISHES[2]},
      {id:'#RG-7680',date:'24 Jun 12:00 PM',items:'Mutton Curry + Rice',total:'₹150',status:'Cancelled',dish:DISHES[3]},
    ]
    const orders = histTab==='All' ? allOrders : allOrders.filter(o=>o.status===histTab)
    const statusStyle={Completed:{bg:'rgba(34,197,94,0.08)',color:C.green,border:'1px solid rgba(34,197,94,0.15)'},Cancelled:{bg:'rgba(239,68,68,0.07)',color:C.red,border:'1px solid rgba(239,68,68,0.12)'}}
    return (
      <Shell back backTo="home" title="Order History" noPad>
        <div style={{display:'flex',borderBottom:`1px solid ${C.border}`}}>
          {['All','Completed','Cancelled'].map(t=>(
            <button key={t} onClick={()=>setHistTab(t)} style={{flex:1,padding:'12px 0',border:'none',background:'transparent',color:histTab===t?C.primary:C.sub,fontSize:13,fontWeight:histTab===t?700:400,borderBottom:`2px solid ${histTab===t?C.primary:'transparent'}`,cursor:'pointer',transition:'all 0.2s'}}>{t}</button>
          ))}
        </div>
        <div style={{padding:'12px 16px 80px'}}>
          {orders.length===0&&<div style={{textAlign:'center',color:C.dim,fontSize:14,marginTop:48}}>No {histTab.toLowerCase()} orders</div>}
          {orders.map((o,i)=>(
            <motion.div key={o.id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.06}} style={{background:C.card,borderRadius:10,padding:16,marginBottom:10,border:`1px solid ${C.border}`}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
                <div><div style={{color:C.gold,fontSize:13,fontWeight:700}}>{o.id}</div><div style={{color:C.dim,fontSize:11,marginTop:3}}>{o.date}</div></div>
                <span style={{background:statusStyle[o.status].bg,color:statusStyle[o.status].color,fontSize:10,fontWeight:600,padding:'3px 10px',borderRadius:4,border:statusStyle[o.status].border}}>{o.status.toUpperCase()}</span>
              </div>
              <div style={{color:C.sub,fontSize:13,marginBottom:12}}>{o.items}</div>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <span style={{color:C.text,fontSize:15,fontWeight:700}}>{o.total}</span>
                {o.status==='Completed'&&<button onClick={()=>{addCart(o.dish);go('cart')}} style={{background:'transparent',border:`1px solid ${C.border}`,borderRadius:6,padding:'6px 14px',color:C.sub,fontSize:12,cursor:'pointer',display:'flex',alignItems:'center',gap:5}}>
                  <RotateCcw size={11}/>Reorder
                </button>}
              </div>
            </motion.div>
          ))}
        </div>
        <BottomNav active="history"/>
      </Shell>
    )
  }

  function ProfileScreen() {
    return (
      <Shell noPad>
        <div style={{background:C.card,padding:'24px 20px 20px',borderBottom:`1px solid ${C.border}`}}>
          <div style={{display:'flex',alignItems:'center',gap:14,marginBottom:20}}>
            <div style={{width:52,height:52,borderRadius:14,background:C.surface,display:'flex',alignItems:'center',justifyContent:'center'}}><User size={22} color={C.sub}/></div>
            <div>
              <div style={{color:C.text,fontSize:18,fontWeight:800}}>Rahul</div>
              <div style={{color:C.sub,fontSize:13,marginTop:2}}>{USER.phone}</div>
            </div>
            <div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:5}}>
              <Crown size={14} color={C.gold}/>
              <span style={{color:C.gold,fontSize:12,fontWeight:600}}>Gold</span>
            </div>
          </div>
          {/* Points */}
          <div style={{background:C.surface,borderRadius:10,padding:'12px 14px'}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
              <span style={{color:C.sub,fontSize:12}}>Loyalty Points</span>
              <span style={{color:C.gold,fontSize:12,fontWeight:600}}>Gold Tier</span>
            </div>
            <div style={{color:C.text,fontSize:24,fontWeight:800,marginBottom:10}}>{USER.points} pts</div>
            <div style={{background:C.dim,borderRadius:2,height:3,overflow:'hidden'}}>
              <motion.div initial={{width:0}} animate={{width:`${USER.points/500*100}%`}} transition={{duration:1,delay:0.3}} style={{height:'100%',background:C.gold,borderRadius:2}}/>
            </div>
            <div style={{display:'flex',justifyContent:'space-between',marginTop:5}}>
              <span style={{color:C.dim,fontSize:11}}>Gold</span>
              <span style={{color:C.dim,fontSize:11}}>{500-USER.points} pts to Platinum</span>
            </div>
          </div>
        </div>

        <div style={{padding:'12px 16px 80px'}}>
          {[
            {icon:<Package size={16} color={C.sub}/>,label:'My Orders',action:()=>go('history')},
            {icon:<Heart size={16} color={C.sub}/>,label:'Favourites',action:()=>go('menu')},
            {icon:<Tag size={16} color={C.sub}/>,label:'Coupons & Offers',action:()=>{setCouponInput('RAYUDU10');go('cart')}},
            {icon:<Settings size={16} color={C.sub}/>,label:'Settings',action:()=>{}},
            {icon:<LogOut size={16} color={C.red}/>,label:'Logout',action:()=>go('splash'),danger:true},
          ].map(({icon,label,action,danger})=>(
            <div key={label} onClick={action} style={{display:'flex',alignItems:'center',gap:14,padding:'15px 0',borderBottom:`1px solid ${C.border}`,cursor:'pointer'}}>
              {icon}
              <span style={{color:danger?C.red:C.text,fontSize:14,flex:1}}>{label}</span>
              {!danger&&<ChevronRight size={15} color={C.dim}/>}
            </div>
          ))}
        </div>
        <BottomNav active="profile"/>
      </Shell>
    )
  }

  function AdminScreen() {
    const stats=[{label:'Total Orders',val:'118',icon:<Package size={16} color={C.sub}/>},{label:'Pending',val:'14',icon:<Clock size={16} color={C.sub}/>},{label:'Completed',val:'104',icon:<CheckCircle size={16} color={C.sub}/>},{label:'Avg Order',val:'₹210',icon:<TrendingUp size={16} color={C.sub}/>}]
    const bars=[30,60,45,80,50,40,100,90,55]
    const hrs=['7A','9A','11A','1P','3P','5P','7P','9P','11P']
    return (
      <div style={{display:'flex',flexDirection:'column',height:'100%',background:C.bg}}>
        <div style={{padding:'16px 16px 12px',borderBottom:`1px solid ${C.border}`,flexShrink:0}}>
          <div style={{color:C.sub,fontSize:11,letterSpacing:1,marginBottom:4}}>ADMIN</div>
          <div style={{color:C.text,fontSize:18,fontWeight:800}}>Dashboard</div>
        </div>
        <div className="scroll-area" style={{flex:1,padding:'16px 16px 80px'}}>
          {/* Revenue */}
          <motion.div {...fadeUp} style={{background:C.card,borderRadius:12,padding:22,marginBottom:14,border:`1px solid ${C.border}`,textAlign:'center'}}>
            <div style={{color:C.sub,fontSize:12,marginBottom:8,letterSpacing:0.5}}>TODAY'S REVENUE</div>
            <div style={{fontSize:40,fontWeight:900,color:C.text}}>₹{adminN.toLocaleString('en-IN')}</div>
            <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:6,marginTop:8}}>
              <TrendingUp size={13} color={C.green}/>
              <span style={{color:C.green,fontSize:13}}>+18% vs yesterday</span>
            </div>
          </motion.div>

          {/* Stat cards */}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:14}}>
            {stats.map((s,i)=>(
              <motion.div key={s.label} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}} style={{background:C.card,borderRadius:10,padding:'14px',border:`1px solid ${C.border}`}}>
                {s.icon}
                <div style={{color:C.text,fontSize:22,fontWeight:800,marginTop:8}}>{s.val}</div>
                <div style={{color:C.sub,fontSize:11,marginTop:3}}>{s.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Chart */}
          <div style={{background:C.card,borderRadius:10,padding:16,marginBottom:14,border:`1px solid ${C.border}`}}>
            <div style={{color:C.sub,fontSize:11,fontWeight:600,letterSpacing:0.5,marginBottom:14}}>HOURLY ORDERS</div>
            <div style={{display:'flex',gap:3,alignItems:'flex-end',height:64}}>
              {bars.map((h,i)=>(
                <div key={i} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:3}}>
                  <motion.div initial={{height:0}} animate={{height:`${h}%`}} transition={{delay:i*0.05,duration:0.5}} style={{width:'100%',borderRadius:'2px 2px 0 0',background:h===100?C.primary:'rgba(30,58,138,0.25)'}}/>
                  <span style={{color:C.dim,fontSize:7}}>{hrs[i]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top items */}
          <div style={{background:C.card,borderRadius:10,padding:16,marginBottom:14,border:`1px solid ${C.border}`}}>
            <div style={{color:C.sub,fontSize:11,fontWeight:600,letterSpacing:0.5,marginBottom:14}}>TOP SELLING</div>
            {[['Mutton Biryani','48 orders','₹10,560'],['Mutton Combo','32 orders','₹8,960'],['Chicken Biryani','24 orders','₹4,320']].map(([n,o,r],i)=>(
              <div key={i} style={{display:'flex',alignItems:'center',gap:12,marginBottom:i<2?14:0}}>
                <div style={{width:24,height:24,borderRadius:6,background:C.surface,display:'flex',alignItems:'center',justifyContent:'center',color:C.sub,fontSize:11,fontWeight:700}}>#{i+1}</div>
                <div style={{flex:1}}><div style={{color:C.text,fontSize:13,fontWeight:600}}>{n}</div><div style={{color:C.dim,fontSize:11,marginTop:1}}>{o}</div></div>
                <div style={{color:C.gold,fontSize:13,fontWeight:600}}>{r}</div>
              </div>
            ))}
          </div>

          <div style={{display:'flex',gap:10}}>
            <button onClick={()=>go('kitchen')} style={{flex:1,padding:12,borderRadius:8,background:C.card,border:`1px solid ${C.border}`,color:C.text,fontSize:13,cursor:'pointer'}}>Kitchen Display</button>
            <button onClick={()=>go('counter')} style={{flex:1,padding:12,borderRadius:8,background:C.card,border:`1px solid ${C.border}`,color:C.text,fontSize:13,cursor:'pointer'}}>Counter Pickup</button>
          </div>
        </div>
      </div>
    )
  }

  function KitchenScreen() {
    const orders=[
      {id:'#RG-7750',num:7750,name:'Suresh',items:'Chicken Biryani ×2',ago:'3 min',priority:true},
      {id:'#RG-7749',num:7749,name:'Rahul',items:'Mutton Biryani + Combo',ago:'8 min',priority:false},
      {id:'#RG-7748',num:7748,name:'Priya',items:'Egg Biryani ×1',ago:'12 min',priority:false},
    ]
    const colors={new:C.primary,preparing:C.gold,ready:C.green}
    return (
      <Shell back backTo="admin" title="Kitchen Display"
        right={<div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:5}}><div style={{width:6,height:6,borderRadius:'50%',background:C.green,animation:'pulse 1s infinite'}}/><span style={{color:C.green,fontSize:12}}>Live</span></div>}>
        {orders.map((o,i)=>(
          <motion.div key={o.id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.08}} style={{background:C.card,borderRadius:10,padding:16,marginBottom:10,border:`1.5px solid ${o.priority?'rgba(30,58,138,0.2)':C.border}`}}>
            {o.priority&&<div style={{display:'inline-block',background:'rgba(30,58,138,0.1)',color:C.primary,fontSize:10,fontWeight:700,padding:'2px 8px',borderRadius:4,marginBottom:8,letterSpacing:0.5}}>PRIORITY</div>}
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
              <div><div style={{color:C.gold,fontSize:13,fontWeight:700}}>{o.id}</div><div style={{color:C.dim,fontSize:12,marginTop:2}}>{o.name} · {o.ago} ago</div></div>
              <span style={{background:`rgba(${kStat[o.num]==='new'?'30,58,138':kStat[o.num]==='preparing'?'217,119,6':'22,163,74'},0.12)`,color:colors[kStat[o.num]],fontSize:10,fontWeight:700,padding:'3px 10px',borderRadius:4,height:'fit-content'}}>
                {kStat[o.num].toUpperCase()}
              </span>
            </div>
            <div style={{color:C.sub,fontSize:13,marginBottom:12}}>{o.items}</div>
            <div style={{display:'flex',gap:8}}>
              {['new','preparing','ready'].map(s=>(
                <button key={s} onClick={()=>setKStat(p=>({...p,[o.num]:s}))} style={{flex:1,padding:'7px 0',borderRadius:6,border:`1px solid ${kStat[o.num]===s?colors[s]:C.border}`,background:kStat[o.num]===s?`rgba(${s==='new'?'30,58,138':s==='preparing'?'217,119,6':'22,163,74'},0.1)`:'transparent',color:kStat[o.num]===s?colors[s]:C.dim,fontSize:11,fontWeight:600,cursor:'pointer',textTransform:'capitalize',transition:'all 0.2s'}}>
                  {s}
                </button>
              ))}
            </div>
          </motion.div>
        ))}
      </Shell>
    )
  }

  function CounterScreen() {
    const [s,setS]=useState('')
    const [collected,setCollected]=useState([])
    const ready=[{id:'#RG-7748',name:'Priya',otp:'5831',items:'Egg Biryani'},{id:'#RG-7749',name:'Rahul',otp:'7429',items:'Mutton Biryani + Combo'}]
    const visible=ready.filter(o=>!collected.includes(o.id)).filter(o=>!s||o.name.toLowerCase().includes(s.toLowerCase())||o.otp.includes(s))
    return (
      <Shell back backTo="admin" title="Counter Pickup">
        <div style={{background:C.card,borderRadius:10,padding:'10px 14px',display:'flex',alignItems:'center',gap:10,border:`1px solid ${C.border}`,marginBottom:14,marginTop:16}}>
          <Search size={14} color={C.dim}/><input value={s} onChange={e=>setS(e.target.value)} placeholder="Search OTP or name..." style={{background:'transparent',border:'none',outline:'none',color:C.text,flex:1,fontSize:14}}/>
        </div>
        {visible.length===0&&<div style={{textAlign:'center',color:C.dim,fontSize:14,marginTop:40}}>All orders collected</div>}
        {visible.map((o,i)=>(
          <motion.div key={o.id} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.08}} style={{background:C.card,borderRadius:10,padding:16,marginBottom:10,border:`1px solid rgba(34,197,94,0.15)`}}>
            <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
              <div><div style={{color:C.gold,fontSize:13,fontWeight:700}}>{o.id}</div><div style={{color:C.dim,fontSize:12,marginTop:2}}>{o.name}</div></div>
              <span style={{background:'rgba(34,197,94,0.08)',color:C.green,fontSize:10,fontWeight:700,padding:'3px 10px',borderRadius:4,border:'1px solid rgba(34,197,94,0.15)'}}>READY</span>
            </div>
            <div style={{color:C.sub,fontSize:13,marginBottom:12}}>{o.items}</div>
            <div style={{display:'flex',gap:10,alignItems:'center'}}>
              <div style={{background:C.surface,borderRadius:8,padding:'8px 16px',fontFamily:'monospace',fontSize:18,fontWeight:700,color:C.gold,letterSpacing:6}}>{o.otp}</div>
              <button onClick={()=>setCollected(p=>[...p,o.id])} style={{flex:1,padding:9,borderRadius:8,background:'rgba(34,197,94,0.08)',border:'1px solid rgba(34,197,94,0.2)',color:C.green,fontSize:12,fontWeight:600,cursor:'pointer'}}>Mark Collected</button>
            </div>
          </motion.div>
        ))}
      </Shell>
    )
  }

  function WhatsAppScreen() {
    const msgs=[
      {text:'✅ *Order Confirmed!*\n\nHi Rahul! Order #RG-7749 received.\n\n🍛 Mutton Biryani + Combo\n💰 Total: ₹488\n⏱️ Ready in ~20 min',time:'8:02 PM'},
      {text:"👨‍🍳 *Kitchen Update*\n\nChef Raju has started preparing your order.",time:'8:08 PM'},
      {text:'🔔 *Order Ready!*\n\nOrder #RG-7749 is ready for pickup.\n\n🔑 OTP: *7429*\n\nValid for 30 minutes.',time:'8:22 PM'},
      {text:'✅ *Collected!*\n\nThank you Rahul!\n\n+25 loyalty points added.\nBalance: 340 pts 👑\n\nSee you next time!',time:'8:24 PM'},
    ]
    return (
      <div style={{display:'flex',flexDirection:'column',height:'100%',background:'#E5DDD5'}}>
        <div style={{background:'#075E54',padding:'12px 16px',display:'flex',alignItems:'center',gap:12,flexShrink:0}}>
          <div style={{width:36,height:36,borderRadius:'50%',background:'rgba(255,255,255,0.15)',display:'flex',alignItems:'center',justifyContent:'center'}}><Phone size={16} color="#fff"/></div>
          <div><div style={{color:'#fff',fontSize:14,fontWeight:600}}>Rayudu Gari Hotel</div><div style={{color:'rgba(255,255,255,0.6)',fontSize:11}}>Business Account · Official</div></div>
        </div>
        <div className="scroll-area" style={{flex:1,padding:'16px 14px'}}>
          <div style={{textAlign:'center',marginBottom:14}}>
            <span style={{background:'rgba(255,255,255,0.7)',color:'#7B7B7B',fontSize:11,padding:'4px 14px',borderRadius:20,boxShadow:'0 1px 2px rgba(0,0,0,0.08)'}}>Today · 29 Jun</span>
          </div>
          {msgs.slice(0,waN).map((m,i)=>(
            <motion.div key={i} initial={{opacity:0,y:8,scale:0.97}} animate={{opacity:1,y:0,scale:1}} style={{maxWidth:'84%',background:'#FFFFFF',borderRadius:'4px 12px 12px 12px',padding:'10px 13px',marginBottom:8,boxShadow:'0 1px 2px rgba(0,0,0,0.1)'}}>
              <div style={{color:'#1A1A1A',fontSize:12.5,lineHeight:1.65,whiteSpace:'pre-line'}}>{m.text}</div>
              <div style={{display:'flex',justifyContent:'flex-end',gap:4,marginTop:6,alignItems:'center'}}>
                <span style={{color:'#AAA',fontSize:10}}>{m.time}</span>
                <span style={{color:'#53BDEB',fontSize:12}}>✓✓</span>
              </div>
            </motion.div>
          ))}
          {waN<msgs.length&&(
            <div style={{display:'flex',gap:4,padding:'6px 13px',background:'#fff',borderRadius:'4px 12px 12px 12px',width:'fit-content',marginBottom:8,boxShadow:'0 1px 2px rgba(0,0,0,0.1)'}}>
              {[0,1,2].map(i=><div key={i} style={{width:6,height:6,borderRadius:'50%',background:'#999',animation:`typeAnim 1.2s ${i*0.2}s infinite`}}/>)}
            </div>
          )}
        </div>
        <div style={{padding:'8px 12px 18px',background:'#F0F0F0',display:'flex',gap:9,alignItems:'center',flexShrink:0}}>
          <div style={{flex:1,background:'#fff',borderRadius:20,padding:'9px 15px',color:'#AAA',fontSize:13,boxShadow:'0 1px 3px rgba(0,0,0,0.08)'}}>Message</div>
          <div style={{width:38,height:38,borderRadius:'50%',background:'#00A884',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',flexShrink:0}}><Phone size={15} color="#fff"/></div>
        </div>
      </div>
    )
  }

  // ── WEB SCREENS (Desktop Layout) ─────────────────────────────
  // Single WebAppScreen with internal tab state — sidebar never re-mounts

  function WebAppScreen() {
    const [tab, setTab] = useState('dashboard')
    // Web-only kitchen state — independent from mobile kStat
    const [webKStat, setWebKStat] = useState({7750:'new',7749:'preparing',7748:'ready',7745:'new'})
    // Counter state lifted here so it survives tab switches
    const [selOrder, setSelOrder]   = useState(null)
    const [searchQ,  setSearchQ]    = useState('')
    const [webOtp,   setWebOtp]     = useState('')
    const [webOtpOk, setWebOtpOk]  = useState(false)
    // WhatsApp state lifted here
    const [selChat, setSelChat] = useState(0)

    // ── Sidebar — called as function so it never re-mounts ────
    const navItems=[
      {id:'dashboard', label:'Dashboard', icon:<BarChart2 size={18}/>},
      {id:'kitchen',   label:'Kitchen',   icon:<ChefHat size={18}/>},
      {id:'counter',   label:'Counter',   icon:<Package size={18}/>},
      {id:'whatsapp',  label:'WhatsApp',  icon:<Phone size={18}/>},
    ]
    function Sidebar() {
      return (
        <div style={{width:220,background:C.primary,display:'flex',flexDirection:'column',flexShrink:0,height:'100%'}}>
          <div style={{padding:'24px 20px 20px',borderBottom:'1px solid rgba(255,255,255,0.1)'}}>
            <div style={{fontSize:18,fontWeight:800,color:'#fff',letterSpacing:-0.5}}>Rayudu Gari</div>
            <div style={{fontSize:10,color:'rgba(255,255,255,0.5)',letterSpacing:3,marginTop:3}}>MILITARY HOTEL</div>
          </div>
          <div style={{padding:'16px 12px',flex:1}}>
            <div style={{color:'rgba(255,255,255,0.35)',fontSize:9,fontWeight:700,letterSpacing:1.2,padding:'0 8px',marginBottom:8}}>MANAGEMENT</div>
            {navItems.map(n=>(
              <button key={n.id} onClick={()=>setTab(n.id)} style={{width:'100%',display:'flex',alignItems:'center',gap:10,padding:'10px 12px',borderRadius:8,border:'none',background:tab===n.id?'rgba(255,255,255,0.15)':'transparent',color:tab===n.id?'#fff':'rgba(255,255,255,0.55)',fontSize:13,fontWeight:tab===n.id?600:400,cursor:'pointer',marginBottom:4,textAlign:'left',transition:'all 0.2s'}}>
                {n.icon}{n.label}
                {tab===n.id&&<div style={{marginLeft:'auto',width:5,height:5,borderRadius:'50%',background:'#fff'}}/>}
              </button>
            ))}
          </div>
          <div style={{padding:'16px 20px',borderTop:'1px solid rgba(255,255,255,0.1)'}}>
            <div style={{color:'rgba(255,255,255,0.4)',fontSize:10}}>Today · 29 Jun 2026</div>
            <div style={{display:'flex',gap:6,marginTop:6,alignItems:'center'}}>
              <div style={{width:6,height:6,borderRadius:'50%',background:'#4ADE80',animation:'pulse 1s infinite'}}/>
              <span style={{color:'rgba(255,255,255,0.55)',fontSize:11}}>Live · 14 pending</span>
            </div>
            <button onClick={()=>go('home')} style={{marginTop:12,width:'100%',padding:'8px 0',borderRadius:6,background:'rgba(255,255,255,0.1)',border:'none',color:'rgba(255,255,255,0.55)',fontSize:12,cursor:'pointer'}}>← Mobile App</button>
          </div>
        </div>
      )
    }

    // ── Tab content — called as plain functions (no re-mount on state change) ──
    function DashboardContent() {
      const stats=[
        {label:"Today's Revenue",val:'₹24,840',sub:'+18% vs yesterday',color:C.primary,icon:<TrendingUp size={20}/>},
        {label:'Total Orders',val:'118',sub:'Today',color:C.green,icon:<Package size={20}/>},
        {label:'Pending',val:'14',sub:'In queue now',color:C.gold,icon:<Clock size={20}/>},
        {label:'Avg Order Value',val:'₹210',sub:'Per customer',color:'#7C3AED',icon:<BarChart2 size={20}/>},
      ]
      const bars=[30,60,45,80,50,40,100,90,55]
      const hrs=['7A','9A','11A','1P','3P','5P','7P','9P','11P']
      const recentOrders=[
        {id:'#RG-7750',name:'Suresh',items:'Chicken Biryani ×2',total:'₹360',status:'preparing',time:'3 min ago'},
        {id:'#RG-7749',name:'Rahul',items:'Mutton Biryani + Combo',total:'₹488',status:'ready',time:'8 min ago'},
        {id:'#RG-7748',name:'Priya',items:'Egg Biryani ×1',total:'₹120',status:'collected',time:'12 min ago'},
        {id:'#RG-7745',name:'Kumar',items:'Chicken Fry ×2',total:'₹320',status:'collected',time:'28 min ago'},
        {id:'#RG-7744',name:'Deepa',items:'Mutton Curry + Rice',total:'₹150',status:'collected',time:'35 min ago'},
      ]
      const statusColor={preparing:C.gold,ready:C.green,collected:C.sub}
      return (
        <>
          <div style={{padding:'20px 28px',borderBottom:`1px solid ${C.border}`,display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0,background:C.card}}>
            <div>
              <div style={{fontSize:22,fontWeight:800,color:C.text}}>Dashboard</div>
              <div style={{color:C.sub,fontSize:13,marginTop:2}}>Sunday, 29 June 2026 · Lunch rush</div>
            </div>
            <div style={{display:'flex',gap:10}}>
              <button onClick={()=>setTab('kitchen')} style={{padding:'9px 18px',borderRadius:8,background:C.surface,border:`1px solid ${C.border}`,color:C.text,fontSize:13,cursor:'pointer'}}>Kitchen View</button>
              <button onClick={()=>setTab('counter')} style={{padding:'9px 18px',borderRadius:8,background:C.primary,border:'none',color:'#fff',fontSize:13,fontWeight:600,cursor:'pointer'}}>Counter View</button>
            </div>
          </div>
          <div className="scroll-area" style={{flex:1,padding:'24px 28px'}}>
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:24}}>
              {stats.map((s,i)=>(
                <motion.div key={s.label} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}} style={{background:C.card,borderRadius:12,padding:20,border:`1px solid ${C.border}`,boxShadow:C.shadow}}>
                  <div style={{width:40,height:40,borderRadius:10,background:`${s.color}18`,display:'flex',alignItems:'center',justifyContent:'center',color:s.color,marginBottom:14}}>{s.icon}</div>
                  <div style={{fontSize:28,fontWeight:900,color:C.text,marginBottom:4}}>{s.val}</div>
                  <div style={{color:C.sub,fontSize:12,marginBottom:3}}>{s.label}</div>
                  <div style={{color:s.color,fontSize:11,fontWeight:600}}>{s.sub}</div>
                </motion.div>
              ))}
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1.2fr 1fr',gap:16,marginBottom:24}}>
              <div style={{background:C.card,borderRadius:12,padding:24,border:`1px solid ${C.border}`}}>
                <div style={{fontSize:14,fontWeight:700,color:C.text,marginBottom:20}}>Hourly Orders</div>
                <div style={{display:'flex',gap:4,alignItems:'flex-end',height:110}}>
                  {bars.map((h,i)=>(
                    <div key={i} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:5}}>
                      <motion.div initial={{height:0}} animate={{height:`${h}%`}} transition={{delay:i*0.05,duration:0.5}} style={{width:'100%',borderRadius:'3px 3px 0 0',background:h===100?C.primary:'rgba(30,58,138,0.2)'}}/>
                      <span style={{color:C.dim,fontSize:9}}>{hrs[i]}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{background:C.card,borderRadius:12,padding:24,border:`1px solid ${C.border}`}}>
                <div style={{fontSize:14,fontWeight:700,color:C.text,marginBottom:18}}>Top Selling</div>
                {[['Mutton Biryani','48 orders','₹10,560',92],['Mutton Combo','32 orders','₹8,960',72],['Chicken Biryani','24 orders','₹4,320',48]].map(([n,o,r,pct],i)=>(
                  <div key={i} style={{marginBottom:i<2?18:0}}>
                    <div style={{display:'flex',justifyContent:'space-between',marginBottom:5}}>
                      <span style={{color:C.text,fontSize:13,fontWeight:600}}>#{i+1} {n}</span>
                      <span style={{color:C.gold,fontSize:13,fontWeight:700}}>{r}</span>
                    </div>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <div style={{flex:1,height:5,background:C.surface,borderRadius:3,overflow:'hidden'}}>
                        <motion.div initial={{width:0}} animate={{width:`${pct}%`}} transition={{delay:0.3+i*0.1,duration:0.6}} style={{height:'100%',background:C.primary,borderRadius:3}}/>
                      </div>
                      <span style={{color:C.sub,fontSize:11,width:52,textAlign:'right'}}>{o}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{background:C.card,borderRadius:12,border:`1px solid ${C.border}`,overflow:'hidden'}}>
              <div style={{padding:'16px 24px',borderBottom:`1px solid ${C.border}`,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <div style={{fontSize:14,fontWeight:700,color:C.text}}>Recent Orders</div>
                <span style={{color:C.sub,fontSize:12}}>Today · {recentOrders.length} orders</span>
              </div>
              <table style={{width:'100%',borderCollapse:'collapse'}}>
                <thead>
                  <tr style={{background:C.surface}}>
                    {['Order ID','Customer','Items','Total','Status','Time'].map(h=>(
                      <th key={h} style={{padding:'10px 20px',textAlign:'left',fontSize:11,fontWeight:600,color:C.sub,letterSpacing:0.5}}>{h.toUpperCase()}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((o)=>(
                    <tr key={o.id} style={{borderTop:`1px solid ${C.border}`}}>
                      <td style={{padding:'14px 20px',fontSize:13,fontWeight:700,color:C.gold}}>{o.id}</td>
                      <td style={{padding:'14px 20px',fontSize:13,color:C.text,fontWeight:500}}>{o.name}</td>
                      <td style={{padding:'14px 20px',fontSize:13,color:C.sub}}>{o.items}</td>
                      <td style={{padding:'14px 20px',fontSize:13,fontWeight:700,color:C.text}}>{o.total}</td>
                      <td style={{padding:'14px 20px'}}>
                        <span style={{background:`${statusColor[o.status]}18`,color:statusColor[o.status],fontSize:11,fontWeight:600,padding:'4px 10px',borderRadius:4,textTransform:'capitalize'}}>{o.status}</span>
                      </td>
                      <td style={{padding:'14px 20px',fontSize:12,color:C.dim}}>{o.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )
    }

    function KitchenContent() {
      const orders=[
        {id:'#RG-7750',num:7750,name:'Suresh',items:['Chicken Biryani ×2'],total:'₹360',ago:'3 min',priority:true},
        {id:'#RG-7749',num:7749,name:'Rahul',items:['Mutton Biryani ×1','Combo Plate ×1'],total:'₹488',ago:'8 min',priority:false},
        {id:'#RG-7748',num:7748,name:'Priya',items:['Egg Biryani ×1'],total:'₹120',ago:'12 min',priority:false},
        {id:'#RG-7745',num:7745,name:'Kumar',items:['Chicken Fry ×2'],total:'₹320',ago:'16 min',priority:false},
      ]
      const colDefs=[
        {key:'new',label:'New Orders',color:C.primary},
        {key:'preparing',label:'Preparing',color:C.gold},
        {key:'ready',label:'Ready for Pickup',color:C.green},
      ]
      const colColor={new:C.primary,preparing:C.gold,ready:C.green}
      return (
        <>
          <div style={{padding:'20px 28px',borderBottom:`1px solid ${C.border}`,display:'flex',alignItems:'center',justifyContent:'space-between',flexShrink:0,background:C.card}}>
            <div>
              <div style={{fontSize:22,fontWeight:800,color:C.text}}>Kitchen Display</div>
              <div style={{color:C.sub,fontSize:13,marginTop:2}}>Live Kanban board — move orders across stages</div>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              <div style={{width:8,height:8,borderRadius:'50%',background:C.green,animation:'pulse 1s infinite'}}/>
              <span style={{color:C.green,fontSize:13,fontWeight:600}}>Live · Auto-refresh</span>
            </div>
          </div>
          <div style={{flex:1,padding:'20px 28px',display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16,overflow:'hidden'}}>
            {colDefs.map(col=>(
              <div key={col.key} style={{display:'flex',flexDirection:'column',overflow:'hidden',borderRadius:12,border:`1px solid ${C.border}`}}>
                <div style={{background:C.card,padding:'14px 16px',display:'flex',alignItems:'center',justifyContent:'space-between',borderBottom:`1px solid ${C.border}`,flexShrink:0}}>
                  <div style={{display:'flex',alignItems:'center',gap:8}}>
                    <div style={{width:8,height:8,borderRadius:'50%',background:col.color}}/>
                    <span style={{color:C.text,fontSize:14,fontWeight:700}}>{col.label}</span>
                  </div>
                  <span style={{background:`${col.color}18`,color:col.color,fontSize:12,fontWeight:700,padding:'3px 10px',borderRadius:4}}>
                    {orders.filter(o=>webKStat[o.num]===col.key).length}
                  </span>
                </div>
                <div className="scroll-area" style={{flex:1,background:'#F0F4FF',padding:'10px',display:'flex',flexDirection:'column',gap:8}}>
                  {orders.filter(o=>webKStat[o.num]===col.key).map(o=>(
                    <div key={o.id} style={{background:C.card,borderRadius:8,padding:14,border:`1.5px solid ${o.priority&&col.key==='new'?C.primary:C.border}`}}>
                      {o.priority&&col.key==='new'&&<div style={{display:'inline-block',background:`${C.primary}12`,color:C.primary,fontSize:9,fontWeight:700,padding:'2px 7px',borderRadius:4,marginBottom:8,letterSpacing:0.5}}>PRIORITY</div>}
                      <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
                        <span style={{color:C.gold,fontSize:12,fontWeight:700}}>{o.id}</span>
                        <span style={{color:C.dim,fontSize:11}}>{o.ago} ago</span>
                      </div>
                      <div style={{color:C.text,fontSize:14,fontWeight:600,marginBottom:4}}>{o.name}</div>
                      {o.items.map((it,ii)=><div key={ii} style={{color:C.sub,fontSize:12,marginBottom:2}}>· {it}</div>)}
                      <div style={{color:C.text,fontSize:13,fontWeight:700,marginTop:8,marginBottom:10}}>{o.total}</div>
                      <div style={{display:'flex',gap:4}}>
                        {['new','preparing','ready'].map(s=>(
                          <button key={s} onClick={()=>setWebKStat(p=>({...p,[o.num]:s}))} style={{flex:1,padding:'5px 0',borderRadius:5,border:`1px solid ${webKStat[o.num]===s?colColor[s]:C.border}`,background:webKStat[o.num]===s?`${colColor[s]}14`:'transparent',color:webKStat[o.num]===s?colColor[s]:C.dim,fontSize:10,fontWeight:600,cursor:'pointer',textTransform:'capitalize',transition:'all 0.15s'}}>{s}</button>
                        ))}
                      </div>
                    </div>
                  ))}
                  {orders.filter(o=>webKStat[o.num]===col.key).length===0&&(
                    <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',color:C.dim,fontSize:13}}>No orders</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )
    }

    function CounterContent() {
      const readyOrders=[
        {id:'#RG-7749',name:'Rahul',phone:'+91 98765 43210',otp:'7429',items:[{n:'Mutton Biryani',q:1,p:220},{n:'Combo Plate',q:1,p:280}],total:'₹488',time:'8:22 PM'},
        {id:'#RG-7748',name:'Priya',phone:'+91 87654 32109',otp:'5831',items:[{n:'Egg Biryani',q:1,p:120}],total:'₹120',time:'8:18 PM'},
      ]
      const filtered=readyOrders.filter(o=>o.name.toLowerCase().includes(searchQ.toLowerCase())||o.otp.includes(searchQ)||o.id.includes(searchQ))
      return (
        <>
          <div style={{padding:'20px 28px',borderBottom:`1px solid ${C.border}`,flexShrink:0,background:C.card,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <div>
              <div style={{fontSize:22,fontWeight:800,color:C.text}}>Counter Pickup</div>
              <div style={{color:C.sub,fontSize:13,marginTop:2}}>Verify OTP and hand out orders</div>
            </div>
            <span style={{background:'rgba(34,197,94,0.1)',color:C.green,fontSize:13,fontWeight:600,padding:'7px 16px',borderRadius:8,border:'1px solid rgba(34,197,94,0.2)'}}>
              {readyOrders.length} Ready for Pickup
            </span>
          </div>
          <div style={{flex:1,display:'flex',overflow:'hidden'}}>
            <div style={{width:340,borderRight:`1px solid ${C.border}`,display:'flex',flexDirection:'column',background:C.card,flexShrink:0}}>
              <div style={{padding:'14px 16px',borderBottom:`1px solid ${C.border}`}}>
                <div style={{display:'flex',alignItems:'center',gap:8,background:C.surface,borderRadius:8,padding:'9px 12px'}}>
                  <Search size={14} color={C.dim}/>
                  <input value={searchQ} onChange={e=>setSearchQ(e.target.value)} placeholder="Search OTP, name, order ID..." style={{background:'transparent',border:'none',outline:'none',color:C.text,flex:1,fontSize:13}}/>
                </div>
              </div>
              <div className="scroll-area" style={{flex:1}}>
                {filtered.map(o=>(
                  <div key={o.id} onClick={()=>{setSelOrder(o);setWebOtp('');setWebOtpOk(false)}} style={{padding:'16px',borderBottom:`1px solid ${C.border}`,cursor:'pointer',background:selOrder?.id===o.id?C.surface:'transparent',transition:'background 0.15s'}}>
                    <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                      <span style={{color:C.gold,fontSize:13,fontWeight:700}}>{o.id}</span>
                      <span style={{background:'rgba(34,197,94,0.1)',color:C.green,fontSize:10,fontWeight:600,padding:'2px 8px',borderRadius:4}}>READY</span>
                    </div>
                    <div style={{color:C.text,fontSize:14,fontWeight:600,marginBottom:2}}>{o.name}</div>
                    <div style={{color:C.sub,fontSize:12,marginBottom:6}}>{o.items.map(i=>i.n).join(', ')}</div>
                    <div style={{display:'flex',justifyContent:'space-between'}}>
                      <span style={{color:C.text,fontSize:13,fontWeight:700}}>{o.total}</span>
                      <span style={{color:C.dim,fontSize:11}}>{o.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="scroll-area" style={{flex:1,padding:'28px 32px'}}>
              {!selOrder ? (
                <div style={{height:'100%',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:14}}>
                  <Package size={52} color={C.dim}/>
                  <div style={{color:C.sub,fontSize:15}}>Select an order from the list to verify</div>
                </div>
              ) : (
                <motion.div key={selOrder.id} initial={{opacity:0,x:12}} animate={{opacity:1,x:0}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:24}}>
                    <div>
                      <div style={{fontSize:22,fontWeight:800,color:C.text,marginBottom:4}}>{selOrder.name}</div>
                      <div style={{color:C.sub,fontSize:13}}>{selOrder.phone} · {selOrder.id}</div>
                    </div>
                    <span style={{background:'rgba(34,197,94,0.1)',color:C.green,fontSize:12,fontWeight:600,padding:'7px 16px',borderRadius:8,border:'1px solid rgba(34,197,94,0.2)'}}>READY</span>
                  </div>
                  <div style={{background:C.card,borderRadius:12,padding:22,marginBottom:16,border:`1px solid ${C.border}`}}>
                    <div style={{color:C.sub,fontSize:11,fontWeight:600,letterSpacing:0.5,marginBottom:14}}>ORDER ITEMS</div>
                    {selOrder.items.map((it,i)=>(
                      <div key={i} style={{display:'flex',justifyContent:'space-between',marginBottom:i<selOrder.items.length-1?12:0}}>
                        <div style={{display:'flex',alignItems:'center',gap:10}}>
                          <div style={{width:7,height:7,borderRadius:'50%',background:C.primary}}/>
                          <span style={{color:C.text,fontSize:14}}>{it.n} <span style={{color:C.dim}}>×{it.q}</span></span>
                        </div>
                        <span style={{color:C.text,fontSize:14,fontWeight:600}}>₹{it.p*it.q}</span>
                      </div>
                    ))}
                    <div style={{borderTop:`1px solid ${C.border}`,marginTop:14,paddingTop:14,display:'flex',justifyContent:'space-between'}}>
                      <span style={{color:C.text,fontSize:15,fontWeight:700}}>Total</span>
                      <span style={{color:C.text,fontSize:16,fontWeight:800}}>{selOrder.total}</span>
                    </div>
                  </div>
                  <div style={{background:C.card,borderRadius:12,padding:24,border:`1px solid ${C.border}`}}>
                    <div style={{color:C.sub,fontSize:11,fontWeight:600,letterSpacing:0.5,marginBottom:16}}>OTP VERIFICATION</div>
                    {webOtpOk ? (
                      <motion.div initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} style={{textAlign:'center',padding:'20px 0'}}>
                        <CheckCircle size={52} color={C.green} style={{margin:'0 auto 12px'}}/>
                        <div style={{fontSize:18,fontWeight:700,color:C.text,marginBottom:6}}>OTP Verified!</div>
                        <div style={{color:C.sub,fontSize:13,marginBottom:20}}>Hand out the order to {selOrder.name}</div>
                        <button onClick={()=>{setSelOrder(null);setWebOtp('');setWebOtpOk(false)}} style={{padding:'12px 32px',borderRadius:8,background:C.green,border:'none',color:'#fff',fontSize:14,fontWeight:600,cursor:'pointer'}}>Mark as Collected</button>
                      </motion.div>
                    ) : (
                      <div>
                        <div style={{color:C.sub,fontSize:13,marginBottom:12}}>Ask customer for their 4-digit OTP</div>
                        <div style={{display:'flex',gap:10}}>
                          <input value={webOtp} onChange={e=>setWebOtp(e.target.value)} maxLength={4} placeholder="• • • •" style={{flex:1,padding:'13px 16px',borderRadius:8,border:`1.5px solid ${C.border}`,fontSize:22,fontWeight:700,textAlign:'center',fontFamily:'monospace',letterSpacing:10,outline:'none',color:C.text,background:C.surface}}/>
                          <button onClick={()=>{if(webOtp===selOrder.otp)setWebOtpOk(true)}} style={{padding:'0 28px',borderRadius:8,background:C.primary,border:'none',color:'#fff',fontSize:14,fontWeight:600,cursor:'pointer'}}>Verify</button>
                        </div>
                        <div style={{color:C.dim,fontSize:12,marginTop:10}}>Demo OTP for {selOrder.name}: <strong style={{color:C.primary}}>{selOrder.otp}</strong></div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </>
      )
    }

    function WhatsAppContent() {
      const chats=[
        {name:'Rahul',phone:'+91 98765 43210',orderId:'#RG-7749',status:'Collected',unread:0,lastMsg:'Thank you Rahul! See you again!',time:'8:24 PM',
          msgs:[
            {text:'✅ *Order Confirmed!*\n\nHi Rahul! Order #RG-7749 received.\n\n🍛 Mutton Biryani + Combo\n💰 Total: ₹488\n⏱️ Ready in ~20 min',time:'8:02 PM'},
            {text:"👨‍🍳 *Kitchen Update*\n\nChef Raju has started preparing your order.",time:'8:08 PM'},
            {text:'🔔 *Order Ready!*\n\nOrder #RG-7749 is ready for pickup.\n\n🔑 OTP: *7429*\n\nValid for 30 minutes.',time:'8:22 PM'},
            {text:'✅ *Collected!*\n\nThank you Rahul!\n\n+25 loyalty points added.\nBalance: 340 pts 👑\n\nSee you next time!',time:'8:24 PM'},
          ]},
        {name:'Priya',phone:'+91 87654 32109',orderId:'#RG-7748',status:'Ready',unread:1,lastMsg:'🔔 Order Ready! OTP: 5831',time:'8:18 PM',
          msgs:[
            {text:'✅ *Order Confirmed!*\n\nHi Priya! Order #RG-7748 received.\n\n🥚 Egg Biryani ×1\n💰 Total: ₹120\n⏱️ Ready in ~18 min',time:'8:00 PM'},
            {text:'🔔 *Order Ready!*\n\nOrder #RG-7748 is ready for pickup.\n\n🔑 OTP: *5831*\n\nValid for 30 minutes.',time:'8:18 PM'},
          ]},
        {name:'Suresh',phone:'+91 76543 21098',orderId:'#RG-7750',status:'Preparing',unread:0,lastMsg:'Chef Raju has started your order.',time:'8:08 PM',
          msgs:[
            {text:'✅ *Order Confirmed!*\n\nHi Suresh! Order #RG-7750 received.\n\n🍗 Chicken Biryani ×2\n💰 Total: ₹360\n⏱️ Ready in ~20 min',time:'8:00 PM'},
            {text:"👨‍🍳 *Kitchen Update*\n\nChef Raju has started preparing your order.",time:'8:08 PM'},
          ]},
      ]
      const chat=chats[selChat]
      const statusColor={Collected:C.green,Ready:C.gold,Preparing:C.primary}
      return (
        <div style={{flex:1,display:'flex',overflow:'hidden'}}>
          <div style={{width:320,borderRight:'1px solid rgba(0,0,0,0.08)',display:'flex',flexDirection:'column',background:'#FFFFFF',flexShrink:0}}>
            <div style={{padding:'16px',background:'#F0F2F5',borderBottom:'1px solid rgba(0,0,0,0.06)'}}>
              <div style={{fontSize:15,fontWeight:700,color:'#111B21',marginBottom:12}}>WhatsApp Notifications</div>
              <div style={{display:'flex',alignItems:'center',gap:8,background:'#FFFFFF',borderRadius:8,padding:'8px 12px',boxShadow:'0 1px 3px rgba(0,0,0,0.06)'}}>
                <Search size={14} color='#667781'/>
                <span style={{color:'#8696A0',fontSize:13}}>Search chats</span>
              </div>
            </div>
            <div className="scroll-area" style={{flex:1}}>
              {chats.map((c,i)=>(
                <div key={i} onClick={()=>setSelChat(i)} style={{display:'flex',gap:12,padding:'12px 16px',background:selChat===i?'#F0F2F5':'#FFFFFF',borderBottom:'1px solid rgba(0,0,0,0.04)',cursor:'pointer',alignItems:'center',transition:'background 0.15s'}}>
                  <div style={{width:48,height:48,borderRadius:'50%',background:C.primary,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,color:'#fff',fontSize:18,fontWeight:700}}>{c.name[0]}</div>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{display:'flex',justifyContent:'space-between',marginBottom:3}}>
                      <span style={{color:'#111B21',fontSize:14,fontWeight:600}}>{c.name}</span>
                      <span style={{color:'#667781',fontSize:11}}>{c.time}</span>
                    </div>
                    <div style={{color:'#667781',fontSize:12,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{c.lastMsg}</div>
                  </div>
                  {c.unread>0&&<div style={{width:18,height:18,borderRadius:'50%',background:'#25D366',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:10,fontWeight:700,flexShrink:0}}>{c.unread}</div>}
                </div>
              ))}
            </div>
          </div>
          <div style={{flex:1,display:'flex',flexDirection:'column',background:'#E5DDD5'}}>
            <div style={{background:'#F0F2F5',padding:'12px 24px',display:'flex',alignItems:'center',gap:14,borderBottom:'1px solid rgba(0,0,0,0.07)',flexShrink:0}}>
              <div style={{width:42,height:42,borderRadius:'50%',background:C.primary,display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:16,fontWeight:700}}>{chat.name[0]}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:15,fontWeight:600,color:'#111B21'}}>{chat.name}</div>
                <div style={{fontSize:12,color:'#667781'}}>{chat.phone} · {chat.orderId}</div>
              </div>
              <span style={{background:`${statusColor[chat.status]}15`,color:statusColor[chat.status],fontSize:12,fontWeight:600,padding:'5px 14px',borderRadius:6}}>{chat.status}</span>
            </div>
            <div className="scroll-area" style={{flex:1,padding:'20px 80px',display:'flex',flexDirection:'column',gap:10}}>
              <div style={{textAlign:'center',marginBottom:8}}>
                <span style={{background:'rgba(255,255,255,0.75)',color:'#7B7B7B',fontSize:11,padding:'4px 14px',borderRadius:20}}>Today · 29 Jun 2026</span>
              </div>
              <AnimatePresence>
                {chat.msgs.map((m,i)=>(
                  <motion.div key={`${selChat}-${i}`} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:i*0.06}} style={{maxWidth:'55%',alignSelf:'flex-end',background:'#D9FDD3',borderRadius:'10px 2px 10px 10px',padding:'10px 14px',boxShadow:'0 1px 2px rgba(0,0,0,0.08)'}}>
                    <div style={{color:'#111B21',fontSize:13,lineHeight:1.7,whiteSpace:'pre-line'}}>{m.text}</div>
                    <div style={{display:'flex',justifyContent:'flex-end',gap:4,marginTop:5,alignItems:'center'}}>
                      <span style={{color:'#667781',fontSize:10}}>{m.time}</span>
                      <span style={{color:'#53BDEB',fontSize:13}}>✓✓</span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div style={{padding:'10px 24px 14px',background:'#F0F2F5',display:'flex',gap:12,alignItems:'center',flexShrink:0}}>
              <div style={{flex:1,background:'#FFFFFF',borderRadius:22,padding:'10px 18px',color:'#8696A0',fontSize:14}}>Type a message</div>
              <div style={{width:44,height:44,borderRadius:'50%',background:'#00A884',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer'}}>
                <Phone size={17} color="#fff"/>
              </div>
            </div>
          </div>
        </div>
      )
    }

    // ── Render: call content as plain functions — no re-mount on state change ──
    return (
      <div style={{display:'flex',height:'100%',background:'#F0F4FF'}}>
        {Sidebar()}
        <div style={{flex:1,display:'flex',flexDirection:'column',overflow:'hidden'}}>
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{opacity:0,x:12}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-12}} transition={{duration:0.18}} style={{flex:1,display:'flex',flexDirection:'column',overflow:'hidden',height:'100%'}}>
              {tab==='dashboard' && DashboardContent()}
              {tab==='kitchen'   && KitchenContent()}
              {tab==='counter'   && CounterContent()}
              {tab==='whatsapp'  && WhatsAppContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    )
  }

  // ── BOTTOM NAV ───────────────────────────────────────────────
  function BottomNav({ active }) {
    const items=[
      {id:'home',label:'Home',icon:<UtensilsCrossed size={20}/>},
      {id:'menu',label:'Menu',icon:<Search size={20}/>},
      {id:'cart',label:'Cart',icon:<ShoppingCart size={20}/>},
      {id:'history',label:'Orders',icon:<Package size={20}/>},
      {id:'profile',label:'Profile',icon:<User size={20}/>},
    ]
    return (
      <div style={{position:'fixed',bottom:0,left:'50%',transform:'translateX(-50%)',width:'100%',maxWidth:430,background:'rgba(255,255,255,0.97)',backdropFilter:'blur(20px)',borderTop:`1px solid ${C.border}`,display:'flex',padding:'10px 0 max(16px,env(safe-area-inset-bottom))',zIndex:20,boxShadow:'0 -4px 20px rgba(0,0,0,0.06)'}}>
        {items.map(({id,label,icon})=>(
          <button key={id} onClick={()=>go(id)} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',gap:4,background:'transparent',border:'none',cursor:'pointer',padding:'2px 0',position:'relative'}}>
            <span style={{color:active===id?C.primary:C.dim,transition:'color 0.2s'}}>{icon}</span>
            {id==='cart'&&cartCount>0&&<span style={{position:'absolute',top:0,right:'18%',background:C.primary,color:'#fff',fontSize:8,fontWeight:700,width:14,height:14,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center'}}>{cartCount}</span>}
            <span style={{fontSize:10,color:active===id?C.primary:C.dim,fontWeight:active===id?600:400,transition:'color 0.2s'}}>{label}</span>
          </button>
        ))}
      </div>
    )
  }

  // ── SCREEN MAP ───────────────────────────────────────────────
  const SCREEN_MAP = {
    splash:SplashScreen, onboarding:OnboardingScreen, login:LoginScreen, otp:OTPScreen,
    home:HomeScreen, menu:MenuScreen, detail:DetailScreen, cart:CartScreen,
    checkout:CheckoutScreen, payment:PaymentScreen, tracking:TrackingScreen,
    ready:ReadyScreen, staff:StaffScreen, complete:CompleteScreen,
    feedback:FeedbackScreen, history:HistoryScreen, profile:ProfileScreen,
    admin:AdminScreen, kitchen:KitchenScreen, counter:CounterScreen, whatsapp:WhatsAppScreen,
    'web':WebAppScreen,
  }
  const Cur = SCREEN_MAP[screen]

  const [navOpen, setNavOpen] = useState(false)
  const custNav=[['splash','Splash'],['onboarding','Onboard'],['login','Login'],['otp','OTP'],['home','Home'],['menu','Menu'],['detail','Detail'],['cart','Cart'],['checkout','Checkout'],['payment','Payment'],['tracking','Tracking'],['ready','Ready'],['staff','Staff'],['complete','Complete'],['feedback','Feedback'],['history','History'],['profile','Profile']]
  const adminNav=[['admin','Admin'],['kitchen','Kitchen'],['counter','Counter'],['whatsapp','WhatsApp']]
  const webNav=[['web','Web Dashboard']]

  return (
    <div style={{position:'fixed',inset:0,background:C.bg,overflow:'hidden'}}>
      {/* Full screen app */}
      <AnimatePresence mode="wait">
        <motion.div key={screen} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:0.18}} style={{position:'absolute',inset:0,overflow:'hidden'}}>
          {Cur&&<Cur/>}
        </motion.div>
      </AnimatePresence>

      {/* Floating demo nav button */}
      <button onClick={()=>setNavOpen(o=>!o)} style={{position:'fixed',bottom:90,right:16,zIndex:200,background:C.primary,border:'none',borderRadius:10,padding:'8px 12px',cursor:'pointer',boxShadow:'0 4px 16px rgba(30,58,138,0.4)',display:'flex',alignItems:'center',gap:6}}>
        <span style={{color:'#fff',fontSize:11,fontWeight:700,letterSpacing:0.5}}>DEMO</span>
      </button>

      {/* Demo nav drawer */}
      <AnimatePresence>
        {navOpen&&(
          <>
            <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setNavOpen(false)} style={{position:'fixed',inset:0,background:'rgba(26,23,20,0.5)',zIndex:300,backdropFilter:'blur(4px)'}}/>
            <motion.div initial={{y:'100%'}} animate={{y:0}} exit={{y:'100%'}} transition={{type:'spring',stiffness:320,damping:30}} style={{position:'fixed',bottom:0,left:0,right:0,zIndex:400,background:'#FFFFFF',borderRadius:'20px 20px 0 0',padding:'0 0 32px',maxHeight:'70vh',overflowY:'auto',boxShadow:'0 -8px 40px rgba(0,0,0,0.12)'}}>
              <div style={{display:'flex',justifyContent:'center',padding:'12px 0 16px'}}>
                <div style={{width:40,height:4,borderRadius:2,background:C.dim}}/>
              </div>
              <div style={{padding:'0 20px'}}>
                <div style={{color:C.dim,fontSize:9,letterSpacing:1,fontWeight:700,marginBottom:10}}>CUSTOMER FLOW</div>
                <div style={{display:'flex',flexWrap:'wrap',gap:6,marginBottom:20}}>
                  {custNav.map(([id,label])=>(
                    <button key={id} onClick={()=>{go(id);setNavOpen(false)}} style={{padding:'6px 12px',borderRadius:6,border:`1px solid ${screen===id?C.primary:C.border}`,background:screen===id?'rgba(30,58,138,0.08)':C.surface,color:screen===id?C.primary:C.sub,fontSize:12,cursor:'pointer',fontWeight:screen===id?600:400}}>
                      {label}
                    </button>
                  ))}
                </div>
                <div style={{color:C.dim,fontSize:9,letterSpacing:1,fontWeight:700,marginBottom:10}}>ADMIN FLOW (Mobile)</div>
                <div style={{display:'flex',flexWrap:'wrap',gap:6,marginBottom:20}}>
                  {adminNav.map(([id,label])=>(
                    <button key={id} onClick={()=>{go(id);setNavOpen(false)}} style={{padding:'6px 12px',borderRadius:6,border:`1px solid ${screen===id?C.gold:C.border}`,background:screen===id?'rgba(217,119,6,0.1)':C.surface,color:screen===id?C.gold:C.sub,fontSize:12,cursor:'pointer',fontWeight:screen===id?600:400}}>
                      {label}
                    </button>
                  ))}
                </div>
                <div style={{color:C.dim,fontSize:9,letterSpacing:1,fontWeight:700,marginBottom:10}}>WEB DASHBOARD</div>
                <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                  {webNav.map(([id,label])=>(
                    <button key={id} onClick={()=>{go(id);setNavOpen(false)}} style={{padding:'6px 12px',borderRadius:6,border:`1px solid ${screen===id?C.primary:C.border}`,background:screen===id?'rgba(30,58,138,0.1)':C.surface,color:screen===id?C.primary:C.sub,fontSize:12,cursor:'pointer',fontWeight:screen===id?600:400}}>
                      {label}
                    </button>
                  ))}
                </div>
                <div style={{marginTop:20,color:C.dim,fontSize:10,textAlign:'center'}}>
                  OTP: <span style={{color:C.primary}}>7429</span> · Coupon: <span style={{color:C.gold}}>RAYUDU10</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
