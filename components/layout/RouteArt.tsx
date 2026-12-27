// Decorative, not geographic or statistical data. Each vehicle follows the
// exact same curve as its lane, in the parent SVG's coordinates.
export const lanes = {
  plane: "M692 -40 Q864 320 1150 108 T1510 80",
  truck: "M825 -40 L1210 166 Q1246 185 1280 168 L1510 50",
  rail: "M794 -42 L1110 116 Q1150 136 1200 136 H1510",
  signal: "M800 -48 C957 42 885 125 1065 125 S1315 30 1490 90",
  quay: "M755 -70 C825 101 1012 53 1155 90 S1339 310 1510 203",
  port: "M850 -80 Q885 93 1150 100 Q1360 109 1510 307",
};
export type Lane = keyof typeof lanes;

function Depots() {
  return <g transform="translate(1090 240)">
    {[[0,0],[105,-54],[210,-108],[311,-161],[-100,52],[156,30],[260,-24],[365,-78]].map(([x,y],i) =>
      <g key={x} transform={`translate(${x} ${y})`}>
        <path d="M-42 0 0 22V-9L-42 -31Z" fill="#b1c9eb"/>
        <path d="M0 22 78 -18V-49L0 -9Z" fill="#91b2db"/>
        <path d="M-42 -31 36 -71 78 -49 0 -9Z" fill={i===1||i===6?"#ffc799":"#fafdff"}/>
        <path d="M-29 -31 36 -64 M-19 -26 46 -59 M-9 -21 56 -54" stroke="#acc5e4" strokeWidth="3"/>
        <path d="M-33 4V-13L-10 -1V16Z" fill="#779ac9"/>
      </g>)}
  </g>;
}

export default function RouteArt({mode}: {mode: Lane}) {
  const lane = lanes[mode];
  if (mode === "plane") return <g>
    <g className="shelf" stroke="#fbfdff" strokeWidth="2.5">
      <circle cx="1190" cy="121" r="368" fill="#c6dff9"/>
      {[310,204,78].map(rx=><ellipse key={rx} cx="1190" cy="121" rx={rx} ry="368"/>)}
      {[72,157,256].map(ry=><ellipse key={ry} cx="1190" cy="121" rx="368" ry={ry}/>)}
    </g>
    <path d="M795 334Q966 -50 1468 199M834 43Q1193 37 1482 400" stroke="#80a9dc" strokeWidth="2"/>
  </g>;
  if (mode === "truck") return <g>
    <path d="M640 0H1440V261L1234 368Q1160 406 1080 366L617 120Q517 60 640 0" fill="#dbe8fc"/>
    <path d="M725 201L1185 -39M817 249L1390 -42M921 303L1480 15" stroke="white" strokeWidth="19"/>
    <g className="shelf"><Depots/></g>
    <path d={lane} stroke="#afc5e6" strokeWidth="46"/>
    <path d={lane} stroke="#f6faff" strokeWidth="39"/>
  </g>;
  if (mode === "rail") return <g>
    <path d="M530 0H1440V218H1120Q1060 218 990 181Z" fill="#ffe5ce"/>
    <g className="shelf" stroke="#efb482" strokeWidth="3">
      <path d="M910 -30 1150 90 Q1185 108 1240 108H1480M980 -30 1186 73 Q1210 85 1260 85H1480"/>
      <path d="M1040 82 Q1128 128 1190 128 L1450 128" stroke="#fff" strokeWidth="12"/>
      {Array.from({length:16},(_,i)=><path key={i} d={`M${1112+i*21} 0v${i%4===0?30:14}`} />)}
    </g>
    <path d={lane} stroke="#d5874e" strokeWidth="25"/>
    <path d={lane} stroke="#fff7ef" strokeWidth="20"/>
    <path d={lane} stroke="#edb688" strokeWidth="18" strokeDasharray="3 15"/>
  </g>;
  if (mode === "signal") return <g>
    <g className="shelf" stroke="#accaf0" strokeWidth="2">
      {[65,103,145,200,265].map(r=><circle key={r} cx="1260" cy="88" r={r} fill="#c1ddff" fillOpacity=".18"/>)}
      <path d="M1055 125 1190 21 1260 88 1390 160 1470 0M1190 21 1390 160M1260 88 1410 23"/>
      {[[1055,125],[1190,21],[1260,88],[1390,160],[1410,23]].map(([cx,cy])=>
        <circle key={cx} cx={cx} cy={cy} r="8" fill="white" strokeWidth="4"/>)}
    </g>
  </g>;
  if (mode === "quay") return <g className="shelf">
    <path d="M730 0H1440V448H920A190 190 0 0 1 730 258Z" fill="#ffe1c6"/>
    {[0,1,2,3,4,5].map(i=><path key={i} d={`M${755+i*24} 0V224Q${755+i*24} ${422-i*24} 948 ${422-i*24}H1480`} stroke="#fff8ef" strokeWidth="5"/>)}
  </g>;
  return <g className="shelf">
    {[360,310,255,197,140].map((r,i)=><circle key={r} cx="1190" cy="165" r={r} fill={i%2?"#c8def7":"#dcebf9"} stroke="white" strokeWidth="3"/>)}
    <path d="M1190 -30V484 M844 165H1480" stroke="white" strokeWidth="3"/>
  </g>;
}
