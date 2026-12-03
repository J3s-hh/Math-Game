/* ===== EDIT THIS FILE: assets, functions, levels ===== */
const ASSETS = {
  vehicles: [                       // h = height in px (bigger number = bigger vehicle); flip:true if it faces LEFT
    {src:'vehicles/5.png',  h:230},
    {src:'vehicles/6.png',  h:230},
    {src:'vehicles/7.png',  h:230},
    {src:'vehicles/8.png',  h:230},
    {src:'vehicles/9.png',  h:230},
    {src:'vehicles/10.png', h:230},
    {src:'vehicles/11.png', h:230}
  ]
};

/* A function = list of pieces (1 piece = normal, 2-3 = piecewise). dom:true = may be undefined (f returns null) */
const FUNCS = {
  add3:[{rule:'x + 3', f:x=>x+3}],
  pw1: [{cond:'x < 0', test:x=>x<0, rule:'x + 5', f:x=>x+5},{cond:'x ≥ 0', test:x=>x>=0, rule:'2x', f:x=>2*x}],
  pw2: [{cond:'x ≤ 1', test:x=>x<=1, rule:'3x', f:x=>3*x},{cond:'x > 1', test:x=>x>1, rule:'x − 2', f:x=>x-2}],
  pw3: [{cond:'x < −1', test:x=>x<-1, rule:'x − 4', f:x=>x-4},
        {cond:'−1 ≤ x ≤ 2', test:x=>x>=-1&&x<=2, rule:'3x', f:x=>3*x},
        {cond:'x > 2', test:x=>x>2, rule:'x + 1', f:x=>x+1}],
  sq:  [{rule:'x² + 1', f:x=>x*x+1}],
  pwq: [{cond:'x < 1', test:x=>x<1, rule:'x²', f:x=>x*x},{cond:'x ≥ 1', test:x=>x>=1, rule:'2x + 1', f:x=>2*x+1}],
  pwb1:[{cond:'x ≤ −2', test:x=>x<=-2, rule:'x + 6', f:x=>x+6},{cond:'x > −2', test:x=>x>-2, rule:'2x', f:x=>2*x}],
  pwb2:[{cond:'x < 3', test:x=>x<3, rule:'3x − 1', f:x=>3*x-1},{cond:'x ≥ 3', test:x=>x>=3, rule:'x²', f:x=>x*x}],
  lin2:[{rule:'2x + 1', f:x=>2*x+1}],
  lin3:[{rule:'3x − 2', f:x=>3*x-2}],
  dom1:[{rule:'6 ÷ (x − 2)',  dom:true, f:x=>x===2?null:6/(x-2)}],
  dom2:[{rule:'12 ÷ (x + 1)', dom:true, f:x=>x===-1?null:12/(x+1)}]
};
const COMPS = {   // f(g(x))
  a:{f:{rule:'x + 2', f:x=>x+2}, g:{rule:'2x',    f:x=>2*x}},
  b:{f:{rule:'3x',    f:x=>3*x}, g:{rule:'x − 1', f:x=>x-1}}
};

/* shortcuts: C = normal cars, K = composition cars, R = reverse (find x) cars */
const C=(fn,xs)=>xs.map(x=>({fn,x}));
const K=(comp,xs)=>xs.map(x=>({comp,x}));
const R=(fn,ps)=>ps.map(([y,ans])=>({fn,y,ans}));

const LEVELS = [
  {name:'Quiet Streets', intro:'Function City is calm, but inputs are starting to arrive.',
   cars:[...C('add3',[2,-1,4]),{fn:'pw1',x:-2,twist:'The sign changed! Pick the road that matches the condition.'},...C('pw1',[3]),{fn:'pw1',x:0,hint:'Careful: what happens exactly at 0?'}],
   learned:['Evaluating functions','Choosing the correct piece','Negative values']},
  {name:'Two-Way Intersections', intro:'Traffic is busier. Roads split in two directions.',
   cars:[{fn:'pw2',x:1,hint:'x = 1 is exactly on the boundary.'},...C('pw2',[2,-3,5]),...C('pw1',[0])],
   learned:['Reading ≤ and > conditions','Evaluating each piece','Boundary values']},
  {name:'Rush Hour', theme:'dusk', intro:'Three roads now! Read every condition.',
   cars:[...C('pw3',[-3,0,2,4,-1]),...C('pw2',[3])],
   learned:['Three-piece functions','Interval conditions','Boundaries on both ends']},
  {name:'Square Streets', intro:'Squares are never negative. Watch out for (−2)².',
   cars:[...C('sq',[3,-2,0,-4]),...C('pwq',[-3,1,2,0])],
   learned:['Evaluating x²','Squaring negative numbers','Piecewise with squares']},
  {name:'Boundary Patrol', theme:'dusk', intro:'Edges matter. Is the boundary included or not?',
   cars:[{fn:'pwb1',x:-2,hint:'Is −2 included? Look at ≤.'},...C('pwb1',[-3,1]),{fn:'pwb2',x:3,hint:'Is 3 included? Look at ≥.'},...C('pwb2',[2,4])],
   learned:['Strict vs inclusive inequalities','Boundary decisions']},
  {name:'Reverse Traffic', intro:'Now the output is given. Find the input x!',
   cars:R('lin2',[[7,3],[-3,-2],[11,5],[1,0]]).concat(R('lin3',[[10,4],[-5,-1]])),
   learned:['Working backwards','Solving f(x) = y','Inverse operations']},
  {name:'Night Shift', theme:'night', intro:'Night falls. Everything is mixed up!',
   cars:[...C('pw1',[-4]),...C('sq',[-3]),...C('pw3',[2]),...C('pwq',[1]),...R('lin2',[[9,4]]),...C('pwb2',[3])],
   learned:['Mixed function types','Staying accurate under pressure']},
  {name:'Roundabout', intro:'Cars go around twice. Do g first, then f!',
   cars:[...K('a',[3,-1,0,2]),...K('b',[2,4])],
   learned:['Composite functions f(g(x))','Order of operations']},
  {name:'Road Closed', theme:'dusk', intro:'Some inputs are not allowed. Watch for division by zero!',
   cars:[...C('dom1',[5,2,0,8]),...C('dom2',[-1,2,3])],
   learned:['Domain of a function','Undefined values']},
  {name:'Grand Finale', theme:'night', intro:'Everything you learned, one last drive.',
   cars:[...C('pw3',[-1]),...C('sq',[-5]),...K('a',[-2]),...C('dom1',[2]),...R('lin3',[[7,3]]),...C('pwb2',[3]),...C('pw1',[0])],
   learned:['Piecewise, squares, composition, domain, inverse']}
];