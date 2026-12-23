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
  function arrow(x1,y1,x2,y2,c=ink,w=1.8){
    const dx=x2-x1, dy=y2-y1, L=sqrt(dx*dx+dy*dy)||1;
    const ux=dx/L, uy=dy/L;
    const sx=x1+11*ux, sy=y1+11*uy, ex=x2-11*ux, ey=y2-11*uy;
    const hx1=ex-6*ux-3*uy, hy1=ey-6*uy+3*ux, hx2=ex-6*ux+3*uy, hy2=ey-6*uy-3*ux;
    return line(sx,sy,ex,ey,c,w)+path(`M${hx1.toFixed(1)} ${hy1.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)} L${hx2.toFixed(1)} ${hy2.toFixed(1)}`,c,w);
  }

  function paintPoisson(idx){
    const ns=[3,4,5,6,7,8];
    const n=ns[idx];
    const N=n*(n-1);
    const dimD=(n===4)?7:2*n;
    const rkPi=(n===4)?6:2*n;
    const codim=N-rkPi;
    const maxW=310, x0=40;
    const wPi=maxW*(rkPi/N), wD=maxW*(dimD/N);
    let g='';
    g+=text(195,28,'Dimension split in V = ℝ'+sup(String(N))+' (n = '+n+')',ink,'V','intro');
    g+=`<rect x="${x0}" y="48" width="${maxW}" height="32" rx="3" fill="none" stroke="${rule}" stroke-width="1.3"/>`;
    g+=`<rect x="${x0}" y="48" width="${wPi.toFixed(1)}" height="32" rx="3" fill="${blue}" fill-opacity=".22" stroke="${blue}" stroke-width="1.5"/>`;
    if(dimD>rkPi){
      g+=`<rect x="${(x0+wPi).toFixed(1)}" y="48" width="${(wD-wPi).toFixed(1)}" height="32" fill="${red}" fill-opacity=".24" stroke="${red}" stroke-width="1.2"/>`;
    }
    g+=text(x0+wPi/2,68,'rank Π = '+rkPi,blue,'\\Pi','intro');
    if(codim>0){
      g+=text(x0+wD+(maxW-wD)/2,68,(n===4?'D-inv: 5':'Casimirs: '+(N-dimD)),soft);
    }
    g+=text(195,112,'dim D'+sub('X')+' = '+dimD+'   ·   rank Π = '+rkPi+'   ·   corank Π = '+codim,ink,'\\mathcal{D}','intro');
    const note=(n===3)?'Symplectic on an open dense subset of ℝ⁶'
      :(n===4)?'5 ratio Casimirs (dim D = 7); Π has corank 6'
      :'Regular 2n-dim symplectic foliation, codim n(n−3) = '+codim;
    g+=text(195,142,note,red);
    const tbl=`<table class="readout"><tr><th>Ambient space V = ℝ<sup>n(n−1)</sup></th><td>dim ${N}</td></tr>`+
      `<tr><th>Distribution D<sub>X</sub> / Poisson rank Π</th><td>${dimD} / ${rkPi}</td></tr>`+
      `<tr class="accent"><th>Poisson corank (Casimir codimension)</th><td>${codim}</td></tr></table>`;
    picture(164,g,'Dimension split of ambient space V into symplectic leaf rank and Casimir codimension',tbl);
    caption.innerHTML=(n===4)
      ?'At n = 4, dim D<sub>X</sub> = 7 (5 independent bipartition-determinant ratio invariants) while rank Π = 6 (corank 12 − 6 = 6; red sliver denotes D/im Π<sup>♯</sup>; individual det X<sub>IJ</sub> are not Casimirs since Π(d det X<sub>IJ</sub>, ·) ≠ 0).'
      :'For every n ≥ 5, Π(X) = ½ ∑ W<sub>k</sub> ∧ V<sub>k</sub> has generic rank 2n and codimension n(n−3).';
  }

  function paintCuts(idx){
    const configs=[
      {name:'None',edges:[],avoid:20,dim:12,note:'2n-dim symplectic leaf (codim 18)'},
      {name:'1 edge',edges:[[0,1]],avoid:14,dim:16,note:'Exact (2n+4) closure D'+sup('(1,2)')},
      {name:'Out-star',edges:[[0,1],[0,2],[0,3],[0,4],[0,5]],avoid:10,dim:21,note:'30 − (10 − 1) = 21 exact'},
      {name:'2-path',edges:[[0,1],[1,2]],avoid:8,dim:23,note:'30 − (8 − 1) = 23 exact'},
      {name:'3-path',edges:[[0,1],[1,2],[2,3]],avoid:4,dim:27,note:'30 − (4 − 1) = 27 exact'},
      {name:'Ham path',edges:[[0,1],[1,2],[2,3],[3,4],[4,5]],avoid:1,dim:30,note:'c(S) = 1; 30/30 LARC verified'}
    ];
    const cfg=configs[idx];
    const cx=108, cy=98, R=62;
    const pts=[];
    for(let k=0;k<6;k++){
      const ang=-PI/2+2*PI*k/6;
      pts.push([cx+R*cos(ang),cy+R*sin(ang)]);
    }
    let g='';
    cfg.edges.forEach(([i,j])=>{g+=arrow(pts[i][0],pts[i][1],pts[j][0],pts[j][1],red,2.2);});
    pts.forEach(([x,y],k)=>{g+=dot(x,y,10,ink,paper)+text(x,y+4,String(k+1),ink);});
    g+=text(204,58,'Control set: '+cfg.name,ink,'S','intro','text-anchor="start"');
    g+=text(204,86,'Avoided cuts c(S) = '+cfg.avoid,red,'c(S)','intro','text-anchor="start"');
    g+=text(204,114,'Sussmann orbit = '+cfg.dim+' / 30',blue,'','','text-anchor="start"');
    g+=text(204,142,cfg.note,soft,'','','text-anchor="start"');
    const tbl=`<table class="readout"><tr><th>Directed edges |S|</th><td>${cfg.edges.length}</td></tr>`+
      `<tr><th>Avoided balanced cuts c(S)</th><td>${cfg.avoid}</td></tr>`+
      `<tr class="accent"><th>Sussmann orbit dim (N = 30)</th><td>${cfg.dim} / 30</td></tr></table>`;
    picture(186,g,'Directed edge control graph on 6 vertices and its avoided balanced cuts and orbit dimension',tbl);
    caption.innerHTML='Each pair of avoided balanced cuts (I×J) ∩ S = ∅ preserves a determinant ratio; reducing c(S) to 1 via a Hamiltonian path restores full 30/30 accessibility at a sampled initial point (while crossing det(X<sub>IJ</sub>) = 0 requires c(S) = 0).';
  }

  function paintSde(idx){
    const modes=[
      {title:'Diagonal Itô / Stratonovich noise',drift:'1.36 × 10⁻⁶ (discretization/roundoff at T = 0.08)',confined:true},
      {title:'Transverse off-diagonal noise',drift:'4.00 × 10⁻¹ (observed at T = 0.08)',confined:false}
    ];
    const m=modes[idx];
    let g='';
    g+=path('M30 96 Q195 46 360 96',blue,2.2,'none');
    g+=text(195,30,m.title,m.confined?blue:red);
    if(m.confined){
      let d='M48 92';
      for(let i=1;i<=24;i++){
        const u=i/24, x=48+294*u;
        const y=96-25*sin(PI*u)+(i%2?2:-2);
        d+=' L'+x.toFixed(1)+' '+y.toFixed(1);
      }
      g+=path(d,red,1.8);
      g+=text(195,126,'DV'+sub('k')+'[V'+sub('k')+'] = V'+sub('k')+',  DW'+sub('k')+'[W'+sub('k')+'] ≡ 0',ink);
      g+=text(195,152,'Trajectory stays a.s. on leaf L'+sub('X(0)'),blue);
    }else{
      let d='M48 92';
      for(let i=1;i<=24;i++){
        const u=i/24, x=48+294*u;
        const y=96-25*sin(PI*u)-38*u*sin(3*PI*u)+18*u;
        d+=' L'+x.toFixed(1)+' '+y.toFixed(1);
      }
      g+=path(d,red,2.0);
      g+=text(195,126,'Nonzero transverse quadratic variation d⟨z⟩ > 0',ink);
      g+=text(195,152,'Escapes symplectic leaf immediately a.s.',red);
    }
    const tbl=`<table class="readout"><tr><th>Noise class (n = 6, Heun, T = 0.08, Δt = 2×10⁻⁴)</th><td>${m.confined?'Diagonal (tangent to D)':'Transverse (outside D)'}</td></tr>`+
      `<tr class="accent"><th>Observed Casimir ratio drift (σ = τ = 0.25)</th><td>${m.drift}</td></tr></table>`;
    picture(170,g,'Comparison of diagonal noise confined to symplectic leaf versus transverse noise escaping leaf',tbl);
    caption.innerHTML=m.confined
      ?'Because DV<sub>k</sub>[V<sub>k</sub>] = V<sub>k</sub> and DW<sub>k</sub>[W<sub>k</sub>] ≡ 0, for n ≥ 5 both Itô and Stratonovich independent diagonal noise stay a.s. on the initial symplectic leaf up to exit from V<sup>reg</sup> or explosion (at n = 4, on the 7D D-leaf).'
      :'Transverse off-diagonal noise produces nonzero Casimir quadratic variation and breaks leaf confinement immediately a.s.';
  }

  function paintSymplectic(idx){
    const methods=[
      {name:'Störmer–Verlet (SV2)',dim:'2n = 12',dH:'5.77 × 10⁻⁶',cas:'2.22 × 10⁻¹⁶',time:'0.16 s',logCas:15.7},
      {name:'Yoshida-4 (Y4)',dim:'2n = 12',dH:'4.55 × 10⁻⁹',cas:'5.55 × 10⁻¹⁷',time:'0.46 s',logCas:16.3},
      {name:'Ambient RK4 on V',dim:'N = 30',dH:'—',cas:'8.49 × 10⁻¹¹',time:'0.20 s',logCas:10.1}
    ];
    let g='';
    g+=text(195,24,'Casimir conservation −log₁₀(error) at n = 6, T = 400',ink);
    methods.forEach((m,i)=>{
      const y=48+i*36, w=m.logCas*10.5;
      const hi=(i===idx);
      const col=(i<2)?blue:red;
      g+=text(128,y+15,m.name,hi?col:soft,'','','text-anchor="end"');
      g+=`<rect x="136" y="${y}" width="${w.toFixed(1)}" height="22" rx="2" fill="${col}" fill-opacity="${hi?'.34':'.14'}" stroke="${col}" stroke-width="${hi?1.8:1.0}"/>`;
      g+=text(142+w,y+15,m.cas,hi?col:soft,'','','text-anchor="start"');
    });
    const m=methods[idx];
    const tbl=`<table class="readout"><tr><th>Method (${m.dim})</th><td>${m.name}</td></tr>`+
      `<tr><th>Max energy oscillation |ΔH<sub>A</sub>|</th><td>${m.dH}</td></tr>`+
      `<tr class="accent"><th>Unit-norm Casimir error (T = 400)</th><td>${m.cas} (ref. ${m.time})</td></tr></table>`;
    picture(164,g,'Bar chart comparing Casimir conservation of explicit Stormer-Verlet, Yoshida-4, and ambient RK4',tbl);
    caption.innerHTML='Separability H<sub>A</sub>(θ, ρ) = T(ρ) + U<sub>A</sub>(θ) yields explicit symmetric symplectic splitting in 2n variables conserving Casimirs identically in exact arithmetic (up to roundoff) while iterates remain in a compact subset of one component of Ω<sub>A</sub>.';
  }

  function draw(){
    controls.replaceChildren();
    if(scene==='poisson')choose(['n=3','n=4','n=5','n=6','n=7','n=8'],paintPoisson);
    else if(scene==='cuts')choose(['None','1 edge','Out-star','2-path','3-path','Ham path'],paintCuts);
    else if(scene==='sde')choose(['Diagonal Itô/Strat','Transverse noise'],paintSde);
    else if(scene==='symplectic')choose(['SV2 (2n=12)','Yoshida-4 (2n=12)','RK4 (N=30)'],paintSymplectic);
  }

  function show(key,claim,node,renderMath){
    const step=profile.visuals[key];
    scene=step?.scene;
    if(!step)return;
    if(!scene)return showPlate($,element,step,node);
    state={poisson:3,cuts:4,sde:0,symplectic:1}[scene];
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