'use strict';
function createGuide($,element,jump,root){
  const model=$('model'),controls=$('choices'),caption=$('caption');
  const lessons={
    poisson:['For n ≥ 5, the cubic anticommutator Poisson bivector foliates the regular locus into 2n-dimensional symplectic leaves','Rank and codimension of Π across dimensions','exact Poisson geometry',
      'On \\(V = \\{X_{ii} = 0\\} \\cong \\mathbb{R}^{n(n-1)}\\), the cubic polynomial bivector \\(\\Pi(X) = \\frac{1}{2}\\sum_{k=1}^n W_k(X) \\wedge V_k(X)\\) is globally Poisson with anticommutator trace form \\(\\Pi(df,dg) = \\frac{1}{2}\\operatorname{tr}(\\operatorname{diag}(X\\,df\\,X)(X\\,dg + dg\\,X) - (f \\leftrightarrow g))\\).',
      'Although \\(\\mathcal{D} = \\operatorname{span}\\{V_i, W_i\\}\\) is involutive over \\(C^\\infty(V)\\), its real Lie algebra is infinite-dimensional for every \\(n \\ge 3\\). At \\(n = 4\\), \\(\\dim\\mathcal{D} = 7\\) while \\(\\operatorname{rank}\\Pi = 6\\); for every \\(n \\ge 5\\), the regular symplectic leaves have dimension \\(2n\\) and codimension \\(n(n-3)\\).',
      'thm:controllability-obstructions'],
    cuts:['Every pair of avoided balanced cuts creates an exact controllability invariant','Balanced-cut controllability explorer (n = 6)','Sussmann orbit bounds',
      'With diagonal controls \\((D(t), L(t))\\) alone, trajectories are trapped in a maximal integral manifold of \\(\\mathcal{D}\\) (dimension \\(2n\\) on \\(V^{\\mathrm{reg}}\\) for \\(n \\ge 5\\); at most \\(7\\) at \\(n = 4\\)). Adding directed edge controls \\(S\\) on \\(n = 2m\\) agents still preserves every ratio \\(\\det(X_{I_1 J_1})/\\det(X_{I_2 J_2})\\) over ordered balanced cuts \\((I, J)\\) avoiding \\(S\\).',
      'At \\(n = 6\\) (\\(N = 30\\)), variational-pullback lower bounds match the avoided-cut upper bound \\(30 - (c(S) - 1)\\) for out-stars (21/30), 2-paths (23/30), 3-paths (27/30), and Hamiltonian paths (30/30). A single edge closes an involutive 16-dimensional distribution \\(\\mathcal{D}^{(1,2)}\\).',
      'thm:stochastic-confinement'],
    sde:['Both Itô and Stratonovich diagonal noise stay confined to regular leaves','Itô–Stratonovich leaf-confinement dichotomy','exact stochastic geometry',
      'Because \\(DV_k[V_k] = V_k\\) and \\(DW_k[W_k] \\equiv 0\\) identically on \\(V\\), the Itô-to-Stratonovich drift correction for independent diagonal noise \\(\\sum \\sigma_k V_k\\,dB_k + \\sum \\tau_k W_k\\,d\\tilde B_k\\) stays strictly inside \\(\\mathcal{D}_X\\) (and vanishes for \\(W_k\\)).',
      'Consequently, for \\(n \\ge 5\\), both Itô and Stratonovich independent diagonal noise preserve every regular \\(2n\\)-dimensional symplectic leaf almost surely up to exit from \\(V^{\\mathrm{reg}}\\) or explosion (at \\(n = 4\\), they preserve the \\(7\\)-dimensional \\(\\mathcal{D}\\)-leaves and \\(5\\) determinant ratios, not the \\(6\\)-dimensional \\(\\Pi\\)-leaves). Only transverse off-diagonal noise breaks confinement.',
      'prop:separable-symplectic'],
    symplectic:['Separability of the leaf Hamiltonian yields explicit symplectic integrators in 2n variables','Explicit Yoshida-4 vs. ambient RK4 (n = 6, T = 400)','structure-preserving integration',
      'The canonical leaf Hamiltonian \\(H_A(\\theta,\\rho) = -\\sum\\log\\rho_i - 2\\log|\\det(C(\\theta)A + S(\\theta))|\\) splits cleanly into \\(T(\\rho) + U_A(\\theta)\\), making both elementary flows explicit in closed form with zero Newton iterations.',
      'On a bounded quasi-periodic orbit near \\(S_6\\) (\\(T = 400, \\Delta t = 0.025\\)), explicit Störmer–Verlet and fourth-order Yoshida preserve all 20 normalized bipartition-determinant components to observed machine precision (\\(< 10^{-15}\\)), over five orders of magnitude tighter than ambient RK4.',
      'thm:cubic-poisson']
  };
  const blue='var(--blue)',red='var(--rust)',ink='var(--ink)',soft='var(--muted)',rule='var(--rule)',paper='var(--paper)';
  let scene,state,identify;
  const {PI,sin,cos,sqrt}=Math;
  const path=(d,c=blue,w=2,fill='none',extra='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" ${extra}/>`;
  const line=(x,y,X,Y,c=soft,w=1,dash='')=>path(`M${x} ${y} L${X} ${Y}`,c,w,'none',dash?`stroke-dasharray="${dash}"`:'');
  const dot=(x,y,r,c=blue,f=c,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="1.6" fill="${f}" ${extra}/>`;
  const text=(x,y,t,c=ink,form='',scope='',extra='')=>`<text x="${x}" y="${y}" fill="${c}" data-form-key="${form}" data-section="${scope}" ${extra}>${t}</text>`;
  const it=s=>`<tspan font-style="italic">${s}</tspan>`;
  const sub=s=>`<tspan baseline-shift="sub" font-size="72%">${s}</tspan>`;
  const sup=s=>`<tspan baseline-shift="super" font-size="72%">${s}</tspan>`;

  function mark(){
    if(!identify)return;
    for(const el of model.querySelectorAll('text[data-section]:not([data-section=""])')){
      identify(el,el.dataset.formKey,'sec:'+el.dataset.section);
    }
  }
  function picture(h,g,desc,tableHtml=''){
    model.innerHTML=`<svg viewBox="0 0 390 ${h}" role="img" aria-label="${desc}">${g}</svg>${tableHtml}`;
    mark();
  }
  function slider(name,min,max,step,format,paint){
    const label=element('label','','track'),input=element('input'),out=element('output'),title=element('span');
    title.innerHTML=name.replace(/ ([a-z])$/,' <i>$1</i>');
    Object.assign(input,{type:'range',min,max,step,value:state});
    function update(){state=+input.value;out.value=format(state);paint(state)}
    input.oninput=update;
    label.append(title,input,out);controls.append(label);update();
  }
  function choose(names,paint){
    const buttons=names.map((name,i)=>{
      const b=element('button',name);
      b.onclick=()=>select(i);controls.append(b);return b;
    });
    function select(i){
      state=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));paint(i);
    }
    select(state);
  }
  function arrow(x1,y1,x2,y2,c=red,w=2.1){
    const dx=x2-x1, dy=y2-y1, L=sqrt(dx*dx+dy*dy)||1;
    const ux=dx/L, uy=dy/L;
    const sx=x1+13*ux, sy=y1+13*uy, ex=x2-13*ux, ey=y2-13*uy;
    const hx1=ex-7*ux-3.5*uy, hy1=ey-7*uy+3.5*ux, hx2=ex-7*ux+3.5*uy, hy2=ey-7*uy-3.5*ux;
    return line(sx,sy,ex,ey,c,w)+path(`M${hx1.toFixed(1)} ${hy1.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)} L${hx2.toFixed(1)} ${hy2.toFixed(1)}`,c,w);
  }

  function paintPoisson(n){
    const N=n*(n-1);
    const dimD=(n===4)?7:2*n;
    const rkPi=(n===4)?6:2*n;
    const codim=N-rkPi;
    // Vertical stacked-bar comparison across n = 3..8 (matching skewness-k3's bar-chart proportions)
    const floor=184, maxN=56, scale=138/maxN;
    let g=line(24,floor,366,floor,soft,1);
    g+=text(195,22,it('V')+' = ℝ'+sup(it('n')+'('+it('n')+'−1)')+' split into symplectic leaf and Casimirs',ink,'V','intro');
    for(let k=3;k<=8;k++){
      const x=52+(k-3)*57;
      const Nk=k*(k-1), rk=(k===4)?6:2*k, dD=(k===4)?7:2*k;
      const hAll=Nk*scale, hPi=rk*scale, hD=dD*scale;
      const active=(k===n);
      const bw=active?30:22;
      // Total ambient dimension box
      g+=`<rect x="${x-bw/2}" y="${(floor-hAll).toFixed(1)}" width="${bw}" height="${hAll.toFixed(1)}" rx="2" fill="none" stroke="${active?ink:rule}" stroke-width="${active?1.5:1.1}"/>`;
      // Symplectic leaf rank (blue)
      g+=`<rect x="${x-bw/2}" y="${(floor-hPi).toFixed(1)}" width="${bw}" height="${hPi.toFixed(1)}" rx="1.5" fill="${blue}" fill-opacity="${active?'.85':'.24'}" stroke="${blue}" stroke-width="${active?1.4:1}"/>`;
      // Extra D-leaf direction at n=4 (rust)
      if(dD>rk){
        g+=`<rect x="${x-bw/2}" y="${(floor-hD).toFixed(1)}" width="${bw}" height="${(hD-hPi).toFixed(1)}" fill="${red}" fill-opacity="${active?'.85':'.4'}"/>`;
      }
      g+=text(x,floor-hAll-6,String(Nk),active?ink:soft);
      g+=text(x,floor+18,it('n')+'='+k,active?red:soft);
    }
    const legY=222;
    g+=`<rect x="64" y="${legY-9}" width="11" height="11" rx="1.5" fill="${blue}" fill-opacity=".85"/>`+text(80,legY,'rank Π = '+rkPi,blue,'\\Pi','intro','text-anchor="start"');
    g+=`<rect x="206" y="${legY-9}" width="11" height="11" rx="1.5" fill="none" stroke="${ink}" stroke-width="1.3"/>`+text(222,legY,'corank = '+codim,soft,'','','text-anchor="start"');
    const tbl=`<table class="readout"><tr><th>Ambient space <i>V</i></th><td><i>n</i>(<i>n</i> − 1)</td><td>${N}</td></tr>`+
      `<tr><th>Leaf distribution <i>D<sub>X</sub></i> / rank Π</th><td>${n===4?'7 / 6':'2<i>n</i> / 2<i>n</i>'}</td><td>${dimD} / ${rkPi}</td></tr>`+
      `<tr class="accent"><th>Casimir codimension</th><td>${n===4?'12 − 6':'<i>n</i>(<i>n</i> − 3)'}</td><td>${codim}</td></tr></table>`;
    picture(236,g,'Stacked bar chart of ambient dimension N = n(n-1) split into symplectic leaf rank and Casimir codimension for n = 3 to 8',tbl);
    caption.innerHTML=(n===4)
      ?'At <i>n</i> = 4, dim <i>D<sub>X</sub></i> = 7 (5 determinant-ratio Casimirs) while rank Π = 6; the rust sliver marks the extra direction in <i>D</i> / im Π<sup>♯</sup>.'
      :(n===3)
      ?'At <i>n</i> = 3, 2<i>n</i> = <i>n</i>(<i>n</i> − 1) = 6, so Π is nondegenerate (symplectic) on an open dense subset of ℝ<sup>6</sup>.'
      :'For every <i>n</i> ≥ 5, Π(<i>X</i>) = ½ ∑ <i>W<sub>k</sub></i> ∧ <i>V<sub>k</sub></i> foliates <i>V</i><sup>reg</sup> into 2<i>n</i>-dimensional symplectic leaves of codimension <i>n</i>(<i>n</i> − 3).';
  }

  function paintCuts(idx){
    const configs=[
      {name:'None',edges:[],avoid:20,dim:12,cut:[0,1,2]},
      {name:'1 edge',edges:[[0,1]],avoid:14,dim:16,cut:[1,2,3]},
      {name:'Out-star',edges:[[0,1],[0,2],[0,3],[0,4],[0,5]],avoid:10,dim:21,cut:[1,2,3]},
      {name:'2-path',edges:[[0,1],[1,2]],avoid:8,dim:23,cut:[2,3,4]},
      {name:'3-path',edges:[[0,1],[1,2],[2,3]],avoid:4,dim:27,cut:[3,4,5]},
      {name:'Ham path',edges:[[0,1],[1,2],[2,3],[3,4],[4,5]],avoid:1,dim:30,cut:[5,4,3]}
    ];
    const cfg=configs[idx];
    const cx=108, cy=114, R=68;
    const pts=Array.from({length:6},(_,k)=>{
      const ang=-PI/2+2*PI*k/6;
      return [cx+R*cos(ang),cy+R*sin(ang)];
    });
    let g=dot(cx,cy,R,rule,'none');
    // Highlight one avoided balanced bipartition (I in blue, J in muted)
    const inI=k=>cfg.cut.includes(k);
    g+=path('M'+pts.filter((_,k)=>inI(k)).map(p=>p.join(' ')).join('L')+'Z',blue,1.6,blue,'fill-opacity=".08"');
    g+=path('M'+pts.filter((_,k)=>!inI(k)).map(p=>p.join(' ')).join('L')+'Z',soft,1.2,soft,'fill-opacity=".06"');
    cfg.edges.forEach(([i,j])=>{g+=arrow(pts[i][0],pts[i][1],pts[j][0],pts[j][1],red,2.2);});
    pts.forEach(([x,y],k)=>{
      const c=inI(k)?blue:ink;
      g+=dot(x,y,11,c,inI(k)?blue:paper)+text(x,y+4.5,String(k+1),inI(k)?paper:ink);
    });
    // Right-hand accessibility gauge
    const gx=222, gw=136;
    g+=text(290,52,cfg.name,ink,'S','intro');
    g+=text(290,78,'Avoided cuts  '+it('c')+'('+it('S')+') = '+cfg.avoid,red,'c(S)','intro');
    g+=`<rect x="${gx}" y="98" width="${gw}" height="24" rx="2" fill="none" stroke="${rule}" stroke-width="1.3"/>`;
    g+=`<rect x="${gx}" y="98" width="${(gw*cfg.dim/30).toFixed(1)}" height="24" rx="2" fill="${blue}" fill-opacity=".82"/>`;
    g+=text(290,144,'Orbit dim  '+cfg.dim+' / 30',blue);
    g+=text(290,170,idx===1?'Closed 16D D'+sup('(1,2)'):idx===0?'12D symplectic leaf':idx===5?'Full 30D LARC':'30 − ('+cfg.avoid+' − 1) = '+cfg.dim,soft);
    const tbl=`<table class="readout"><tr><th>Directed edges |<i>S</i>|</th><td>in <i>K</i><sub>6</sub></td><td>${cfg.edges.length}</td></tr>`+
      `<tr><th>Avoided balanced cuts <i>c</i>(<i>S</i>)</th><td>(<i>I</i> × <i>J</i>) ∩ <i>S</i> = ∅</td><td>${cfg.avoid}</td></tr>`+
      `<tr class="accent"><th>Sussmann orbit dimension</th><td><i>N</i> = 30</td><td>${cfg.dim} / 30</td></tr></table>`;
    picture(212,g,'Directed edge control graph on 6 vertices with an avoided balanced bipartition and Sussmann orbit dimension',tbl);
    caption.innerHTML='Blue vertices show one avoided block <i>I</i> with no controlled edge directed to <i>J</i>. Every pair of avoided cuts conserves a determinant ratio; reducing <i>c</i>(<i>S</i>) to 1 via a Hamiltonian path restores full 30-dimensional accessibility.';
  }

  function paintSde(idx){
    const confined=(idx===0);
    let g='';
    // Foliation background leaves
    g+=path('M30 74 Q195 36 360 74',rule,1.4,'none');
    g+=path('M30 156 Q195 118 360 156',rule,1.4,'none');
    // Initial symplectic leaf L_{X(0)}
    g+=path('M30 115 Q195 77 360 115',blue,2.4,'none');
    g+=dot(52,110,4,blue,paper);
    g+=text(195,24,confined?'Diagonal Itô / Stratonovich noise':'Transverse off-diagonal noise',confined?blue:red);
    g+=text(348,104,'L'+sub('X(0)'),blue,'\\mathcal{L}_{X(0)}','intro','text-anchor="end"');
    if(confined){
      let d='M52 110';
      for(let i=1;i<=30;i++){
        const u=i/30, x=52+286*u;
        const y=115-19*sin(PI*u)+(i%2?1.8:-1.8);
        d+=' L'+x.toFixed(1)+' '+y.toFixed(1);
      }
      g+=path(d,red,2.0);
      g+=text(195,190,'d⟨'+it('z')+'⟩ = 0   ·   confined to leaf a.s.',blue);
    }else{
      let d='M52 110';
      for(let i=1;i<=30;i++){
        const u=i/30, x=52+286*u;
        const y=115-19*sin(PI*u)-42*u*sin(2.5*PI*u)+14*u;
        d+=' L'+x.toFixed(1)+' '+y.toFixed(1);
      }
      g+=path(d,red,2.1);
      g+=text(195,190,'d⟨'+it('z')+'⟩ > 0   ·   exits leaf immediately a.s.',red);
    }
    const tbl=`<table class="readout"><tr><th>Noise class (<i>n</i> = 6, Heun, <i>T</i> = 0.08)</th><td>σ = τ = 0.25</td><td>${confined?'Diagonal':'Transverse'}</td></tr>`+
      `<tr class="accent"><th>Observed Casimir ratio drift</th><td>Δ<i>t</i> = 2 × 10<sup>−4</sup></td><td>${confined?'1.36 × 10<sup>−6</sup>':'4.00 × 10<sup>−1</sup>'}</td></tr></table>`;
    picture(212,g,'Foliation leaves showing diagonal noise confined to the initial leaf versus transverse noise escaping immediately',tbl);
    caption.innerHTML=confined
      ?'Because <i>DV<sub>k</sub></i>[<i>V<sub>k</sub></i>] = <i>V<sub>k</sub></i> and <i>DW<sub>k</sub></i>[<i>W<sub>k</sub></i>] ≡ 0, both Itô and Stratonovich independent diagonal noise stay almost surely on <i>L</i><sub><i>X</i>(0)</sub> up to exit from <i>V</i><sup>reg</sup> or explosion.'
      :'Transverse off-diagonal noise gives strictly increasing quadratic variation in a local Casimir coordinate <i>z<sub>j</sub></i>, breaking leaf confinement immediately almost surely.';
  }

  function paintSymplectic(idx){
    const methods=[
      {name:'SV2',full:'Störmer–Verlet (SV2)',dim:'2n = 12',dH:'5.77 × 10⁻⁶',cas:'2.22 × 10⁻¹⁶',time:'0.16 s',digits:15.7},
      {name:'Yoshida-4',full:'Yoshida-4 (Y4)',dim:'2n = 12',dH:'4.55 × 10⁻⁹',cas:'5.55 × 10⁻¹⁷',time:'0.46 s',digits:16.3},
      {name:'Ambient RK4',full:'Ambient RK4 on V',dim:'N = 30',dH:'—',cas:'8.49 × 10⁻¹¹',time:'0.20 s',digits:10.1}
    ];
    const floor=184, scale=130/17;
    let g=line(24,floor,366,floor,soft,1);
    g+=text(195,22,'Casimir conservation  −log₁₀(error)  at  '+it('n')+' = 6, '+it('T')+' = 400',ink);
    // Machine precision reference line (~15.7 digits)
    const yMach=floor-15.7*scale;
    g+=line(24,yMach,366,yMach,soft,1,'4 4');
    g+=text(364,yMach-5,'float64 ε',soft,'','','text-anchor="end"');
    methods.forEach((m,i)=>{
      const x=82+i*113;
      const h=m.digits*scale;
      const hi=(i===idx);
      const col=(i<2)?blue:red;
      g+=`<rect x="${x-26}" y="${(floor-h).toFixed(1)}" width="52" height="${h.toFixed(1)}" rx="2" fill="${col}" fill-opacity="${hi?'.88':'.25'}" stroke="${col}" stroke-width="${hi?1.6:1}"/>`;
      g+=text(x,floor-h/2+5,m.digits.toFixed(1),hi?paper:col);
      g+=text(x,floor+20,m.name,hi?ink:soft);
    });
    const m=methods[idx];
    const tbl=`<table class="readout"><tr><th>Method (${m.dim})</th><td>ref. ${m.time}</td><td>${m.full}</td></tr>`+
      `<tr><th>Max energy oscillation</th><td>|Δ<i>H<sub>A</sub></i>|</td><td>${m.dH}</td></tr>`+
      `<tr class="accent"><th>Casimir error (<i>T</i> = 400)</th><td>20 ratios</td><td>${m.cas}</td></tr></table>`;
    picture(222,g,'Vertical bar chart comparing Casimir conservation digits of Störmer-Verlet, Yoshida-4, and ambient RK4',tbl);
    caption.innerHTML='Separability <i>H<sub>A</sub></i>(θ, ρ) = <i>T</i>(ρ) + <i>U<sub>A</sub></i>(θ) yields explicit symmetric symplectic splittings in 2<i>n</i> variables conserving all Casimir ratios to machine precision.';
  }

  function draw(){
    controls.replaceChildren();
    if(scene==='poisson')slider('Agents n',3,8,1,String,paintPoisson);
    else if(scene==='cuts')choose(['None','1 edge','Out-star','2-path','3-path','Ham path'],paintCuts);
    else if(scene==='sde')choose(['Diagonal Itô/Strat','Transverse noise'],paintSde);
    else if(scene==='symplectic')choose(['SV2 (2n=12)','Yoshida-4 (2n=12)','RK4 (N=30)'],paintSymplectic);
  }

  function show(key,claim,node,renderMath){
    const step=profile.visuals[key];
    scene=step?.scene;
    if(!step)return;
    if(!scene)return showPlate($,element,step,node);
    state={poisson:6,cuts:4,sde:0,symplectic:1}[scene];
    const [title,heading,kind,intro,lesson,next]=lessons[scene];
    $('number').textContent=node.number;
    $('page').href=pdf(node.page);$('page').textContent='Paper · p. '+node.page+' ↗';
    $('guideTitle').textContent=title;$('figtitle').textContent=heading;$('kind').textContent=kind;
    for(const a of root.querySelectorAll('.chapters a:not(#indexLink)')){
      if(profile.visuals[a.hash.slice(1)]?.scene===scene)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
    $('plate').hidden=true;
    $('text').replaceChildren(element('h3',title),element('p',intro),element('p',lesson));
    if(next&&profile.visuals[next]){
      $('text').append(jump(next,lessons[profile.visuals[next].scene][1]+' →'));
    }
    renderMath?.($('text'));
    draw();
  }
  return {show,identify(fn){identify=fn;if(scene)mark()},save:()=>({scene,state}),restore(s){if(scene&&s?.scene===scene){state=s.state;draw()}}};
}
