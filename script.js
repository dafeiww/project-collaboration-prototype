/* 本文件只运行交互演示；真实账号核验、授权与数据存储必须由服务端实现。 */
const icons = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  layers: '<rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="10" width="18" height="4" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/>',
  folder: '<path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2"/><path d="M16 5a3 3 0 0 1 0 6m1 4a5 5 0 0 1 4 5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="m14 5-7 7 7 7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  shield: '<path d="M12 2 20 5v6c0 5-3.1 8.6-8 11-4.9-2.4-8-6-8-11V5l8-3z"/><path d="m9 12 2 2 4-4"/>',
  person: '<circle cx="12" cy="7" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/>',
  eye: '<path d="M2 12s3.7-6 10-6 10 6 10 6-3.7 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.8"/>',
  pulse: '<path d="M2 12h5l3-7 4 14 3-7h5"/>',
  chart: '<path d="M4 20V4m0 16h16M8 15l4-4 3 2 5-7"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>'
};
icons.copy = '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 4H5a2 2 0 0 0-2 2v11"/>';
icons.share = '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/>';
icons.download = '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>';
icons.trash = '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>';
icons.check = '<path d="m5 12 4 4L19 6"/>';
icons.refresh = '<path d="M20 11a8 8 0 1 0-2 6m2-12v6h-6"/>';
icons.filter = '<path d="M4 5h16l-6 7v5l-4 2v-7L4 5Z"/>';
function icon(name, cls = 'icon') { return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`; }
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon, 'icon'); });

const roleNames = {owner:'项目拥有者',admin:'项目管理员',member:'项目成员',visitor:'项目访问者'};
const projectRoles = ['admin','member','visitor'];
const groupRoleNames = {admin:'课题组管理员',member:'课题组成员'};
const groupRoles = Object.keys(groupRoleNames);
// 身份切换用于体验发起方与不同接收成员，并非真实登录鉴权。
const identityUsers = { owner:'owner-1', manager:'manager-1', support:'support-1', member:'li-1' };
const previewRoleNames={owner:'项目拥有者',manager:'项目管理员',support:'技术支持',member:'成员'};
// 暂不开放取消、重新协作；保留历史记录与实现，后续可单独恢复入口。
const collaborationFeatures=Object.freeze({cancel:false,restart:false});
const previewParams=new URLSearchParams(location.search);
const previewRoleAliases={owner:'owner',manager:'manager',support:'support',member:'member',recipient:'member'};
let recipientUserId='li-1';
const roleIcons = { owner:'shield', admin: 'shield', member: 'person', visitor:'eye' };
const roleDescriptions = {
  owner: '拥有项目，指定项目管理员并管理项目授权。',
  admin: '管理成员与权限，在授权范围内管理项目。',
  member: '开展分析，使用授权数据，修改分析记录名称。',
  visitor:'仅查看项目和分析结果，不提交分析或修改记录。'
};
// 服务人员只由具体项目的负责人员信息确定，不进入成员库或课题组。
const supportTypes = {technical:'技术支持',aftersales:'售后支持'};
const supportPageTitle = '技术管理';
const projectSupportPeople = [
  {id:'support-1',name:'张工',phone:'13800000004',account:'tech.support',supportType:'technical'},
  {id:'support-2',name:'李工',phone:'13800000014',account:'tech.li',supportType:'technical'},
  {id:'aftersales-1',name:'刘老师',phone:'13800000024',account:'service.liu',supportType:'aftersales'},
  {id:'aftersales-2',name:'周老师',phone:'13800000034',account:'service.zhou',supportType:'aftersales'}
];
const projectSupportAssignments = Object.fromEntries([
  ['support-1',['pending-collab-01','pending-collab-03','analysis','protein-mod-1','protein-mod-2','single-cell','small-rna','transcript-metab','diversity-metab','visual','meta-02','rna-02','protein-01','multi-01','lnc-01','chip-01','wes-01']],
  ['support-2',['pending-collab-04','rna-01','protein-02','small-rna-01','methy-01','gw-01']],
  ['aftersales-1',['pending-collab-02','pending-collab-05','meta-01','metab-01','multi-02','visual-01']],
  ['aftersales-2',['pending-collab-06','metab-02','small-rna-02','visual-02','qc-01']]
].flatMap(([personId,ids])=>ids.map(id=>[id,personId])));
function isSupportPerson(value) {
  const id=typeof value==='string'?value:value?.id;
  return projectSupportPeople.some(user=>user.id===id)||!!(value&&typeof value==='object'&&value.supportType);
}
let directory = [
  { id: 'owner-1', name: '王老师', phone: '13800000000', account: 'wang.laoshi' },
  { id: 'chen-1', name: '陈老师', phone: '13800000001', account: 'chen.laoshi' },
  { id: 'li-1', name: '小李', phone: '13800000002', account: 'xiao.li' },
  { id: 'zhou-1', name: '小周', phone: '13800000003', account: 'xiao.zhou' },
  { id: 'xia-1', name: '夏老师', phone: '13800000005', account: 'xia.laoshi' },
  { id: 'lin-1', name: '林老师', phone: '13800000006', account: 'lin.laoshi' }
];
const demoPlatformAccounts = [
  { id: 'manager-1', name: '陈管理者', phone: '13800000010', email: 'project.manager@example.com', emailBound: true, account: 'project.manager' },
  { id: 'demo-zhao', name: '赵研究员', phone: '13800000007', email: 'zhao.researcher@example.com', emailBound: true, account: 'zhao.researcher' },
  { id: 'demo-sun', name: '孙研究员', phone: '13800000008', email: 'sun.researcher@example.com', emailBound: false, account: 'sun.researcher' },
  { id: 'demo-wu', name: '吴研究员', phone: '13800000009', email: 'wu.researcher@example.com', emailBound: true, account: 'wu.researcher' }
];
const groupRosterExampleAccounts = [
  ['孙浩','sun.hao','转录组分析'],['赵敏','zhao.min','临床样本'],['刘洋','liu.yang','数据质控'],
  ['周宁','zhou.ning','实验研究'],['吴桐','wu.tong','蛋白组分析'],['陈悦','chen.yue','统计分析'],
  ['郑凯','zheng.kai','样本管理'],['许晨','xu.chen','多组学研究'],['何静','he.jing','代谢组分析'],
  ['林安','lin.an','生信分析'],['Emma Wilson','emma.wilson','国际协作'],['David Chen','david.chen','结果复核']
].map(([name,account,remark],index)=>({id:'roster-example-'+String(index+1).padStart(2,'0'),name,account,remark,phone:index<10?'13900001'+String(index+1).padStart(3,'0'):'',email:index>=10?account+'@example.org':'',emailBound:index>=10}));
demoPlatformAccounts.push(...groupRosterExampleAccounts);
const memberPickerExamples = [
  {id:'picker-example-he',name:'何研究员',account:'he.researcher',phone:'13900002001',email:'',emailBound:false,remark:'样本研究'},
  {id:'picker-example-luo',name:'罗研究员',account:'luo.researcher',phone:'13900002002',email:'',emailBound:false,remark:'数据分析'},
  {id:'picker-example-alice',name:'Alice Smith',account:'alice.smith',phone:'',email:'alice.smith@example.org',emailBound:true,remark:'国际协作'}
];
demoPlatformAccounts.push(...memberPickerExamples);
const repeatableDemoAccountId='demo-zhao';
// 重复演示记录使用独立 ID；不加入平台账号索引，避免同一联系方式被误判为多账户。
let demoMemberInstances=[];
function isDemoMemberInstance(user) { return user?.demoSourceId===repeatableDemoAccountId&&user.id!==repeatableDemoAccountId; }
function isRepeatableDemoAccount(user) { return user?.id===repeatableDemoAccountId; }
function demoMemberLabel(user) { return isDemoMemberInstance(user)?` · ${isEnglishVersion?'Demo':'示例'} ${user.demoSequence}`:''; }
// 成员库与示例平台注册账号分开保存；移除成员不注销账号，之后仍可重新添加。
let platformAccounts = [...directory,...demoPlatformAccounts].map(u=>({...u}));
const accountKeys=['phone','email','account'];
const isEnglishVersion=document.documentElement.lang.toLowerCase().startsWith('en');
const visibleAccountKeys=isEnglishVersion?['email','account']:accountKeys;
const accountEntryLabel=isEnglishVersion?'email or username':'手机号、已绑定邮箱或用户名';
const accountPairLabel=isEnglishVersion?'email + username':'手机号／已绑定邮箱 + 用户名';
const memberContactLabel=isEnglishVersion?'Email':'手机号 / 邮箱';
const accountCopy={
  subtitle:'',
  mismatch:isEnglishVersion?'The email and username must belong to the same account.':'手机号或已绑定邮箱须与用户名属于同一账户。',
  contactHint:isEnglishVersion?'Use the account email and username.':'手机号为注册信息；邮箱为账号后续绑定的信息，绑定后可用于匹配。',
  unmatched:isEnglishVersion?'No account matched. Check the complete email or username.':'未匹配到账户，请核对完整手机号或已绑定邮箱。邮箱须先绑定到该账号。',
  ambiguous:isEnglishVersion?'These details match more than one account. Check them and try again.':'账号信息存在重复关联，无法唯一匹配，请核对后重试。'
};
const safetyMessage='请核对匹配的用户名、邮箱和手机号是否属于同一成员';
function accountValue(value) { return String(value||'').trim().toLowerCase(); }
function usableAccountValue(user,key) {
  if(key==='email'&&!isEnglishVersion&&!user.emailBound)return '';
  if(key==='phone'&&isEnglishVersion)return '';
  return accountValue(user[key]);
}
function contactKeyFor(value) { return isEnglishVersion||String(value||'').includes('@')?'email':'phone'; }
function accountContact(user,preferred='',masked=false) {
  const key=isEnglishVersion?'email':preferred==='email'&&usableAccountValue(user,'email')?'email':user.phone?'phone':'email';
  const value=key==='email'?usableAccountValue(user,'email'):String(user.phone||'');
  return {key,value:masked&&key==='phone'&&value?`${value.slice(0,3)} **** ${value.slice(-4)}`:value,label:isEnglishVersion?'Email':key==='email'?'邮箱（已绑定）':'手机号'};
}
function memberIdentifier(user) {
  if(isEnglishVersion)return [usableAccountValue(user,'email'),usableAccountValue(user,'account')].filter(Boolean).join(' / ')||'Not provided';
  return [usableAccountValue(user,'account'),usableAccountValue(user,'phone')].filter(Boolean).join(' / ')||[usableAccountValue(user,'email')].filter(Boolean).join(' / ')||'未登记';
}
function memberAccountsDisplay(user) {
  return [user.account,user.phone,user.email].map(v=>String(v||'').trim()).filter(Boolean).join(' / ')||(isEnglishVersion?'Not provided':'未登记');
}
function memberAccountStack(user) {
  const items=[
    {label:isEnglishVersion?'Username':'用户名',value:String(user.account||'').trim()},
    {label:isEnglishVersion?'Phone':'手机号',value:String(user.phone||'').trim()},
    {label:isEnglishVersion?'Email':'邮箱',value:usableAccountValue(user,'email')}
  ].map(item=>({...item,value:item.value||(isEnglishVersion?'Not provided':'未绑定')}));
  const rows=items.map(item=>`<div class="member-account-line"><span>${safe(item.label)}</span><span${item.value==='未绑定'||item.value==='Not provided'?' class="empty"':''}>${safe(item.value)}</span></div>`).join('');
  return `<div class="member-account-stack">${rows}</div>`;
}
const exampleMemberRemarks={'owner-1':'项目负责人','manager-1':'协作管理','chen-1':'课题负责人','li-1':'数据分析','zhou-1':'实验研究','xia-1':'临床研究','lin-1':'生信分析','demo-zhao':'科研协作','demo-sun':'数据整理','demo-wu':'结果审核'};
function savedMemberRemark(user) { return String(user?.remark||'').trim(); }
function memberRemark(user) { if(user?.memberAliasDefined===true)return savedMemberRemark(user);return savedMemberRemark(user)||exampleMemberRemarks[user?.id]||exampleMemberRemarks[user?.demoSourceId]||(isSupportPerson(user)?'项目支持':'成员'); }
function memberIdentity(user) { return `<strong class="member-account">${safe(user.account||user.name||'未登记')}</strong><span class="member-remark">${safe(memberRemark(user))}</span>`; }

function accountSearchText(user) { return [user.name,user.account||'',user.phone||'',user.email||'',user.remark||'',...visibleAccountKeys.map(key=>usableAccountValue(user,key))].join(' ').toLowerCase(); }
function resolvePlatformAccount(value,key=null) {
  const query=accountValue(value);
  if(!query)return {user:null,status:'empty'};
  const keys=key==='contact'?[contactKeyFor(value)]:key?[key]:visibleAccountKeys;
  const matches=platformAccounts.filter(u=>keys.some(k=>usableAccountValue(u,k)===query));
  if(matches.length!==1)return {user:null,status:matches.length?'ambiguous':'unmatched'};
  const user=matches[0];
  const conflict=platformAccounts.some(u=>u.id!==user.id&&visibleAccountKeys.some(k=>usableAccountValue(user,k)&&usableAccountValue(u,k)===usableAccountValue(user,k)));
  return conflict?{user:null,status:'ambiguous'}:{user,status:'matched'};
}
// 六条从未协作的示例置顶；旧浏览器只补充缺失项，不重置已完成的协作操作。
const pendingCollaborationExamples = [
  ['肠道菌群宏基因组测序分析','宏基因组分析'],
  ['植物根际微生物多样性分析','微生物多样性分析'],
  ['人外周血单细胞转录组分析','新版单细胞转录组分析'],
  ['肝组织定量蛋白组分析','定量蛋白组云分析'],
  ['血清非靶向代谢组分析','非靶向代谢组分析'],
  ['肿瘤组织转录组联合分析','转录组云分析']
].map(([name,category],index)=>{
  const number=String(index+1).padStart(2,'0');
  return {id:'pending-collab-'+number,ticket:'PT20261029NC0'+number,contract:'CT202610290'+number,code:'PAIS20261029NC0'+number,name:'待协作示例-'+name,category,created:'2026-10-29 09:'+String(30-index).padStart(2,'0')+':00',status:'完成',type:'云分析',collab:false,hasCollaborated:false,members:[{id:'owner-1',role:'owner'}],visitorDownload:false};
});
const initialProjects = [
  ...pendingCollaborationExamples,
  { id: 'analysis', ticket: 'DemoProjectID', contract: 'DemoContractID', code: 'PT202610201731FS5D', name: '测试示例-定量蛋白组云分析', category: '定量蛋白组云分析', created: '2026-10-20 17:31:42', status: '完成', type: '云分析', collab: true, members: [
    { id: 'owner-1', role: 'owner' }, { id: 'support-1', role: 'admin', initial: true },
    { id: 'chen-1', role: 'admin' }, { id: 'li-1', role: 'member' }, { id: 'zhou-1', role: 'member' }, { id: 'lin-1', role: 'member' }, { id: 'xia-1', role: 'visitor' }
  ], visitorDownload: true },
  { id: 'protein-mod-1', ticket: 'DemoProjectID', contract: 'DemoContractID', code: 'PT202610100956LETO', name: '测试示例-修饰蛋白组云分析', category: '修饰蛋白组云分析', created: '2026-10-10 09:56:29', status: '完成', type: '云分析', collab: true, members: [
    { id: 'owner-1', role: 'owner' }, { id: 'support-1', role: 'admin', initial: true }, { id: 'chen-1', role: 'admin' }, { id: 'li-1', role: 'member' }
  ], visitorDownload: true },
  { id: 'protein-mod-2', ticket: 'DemoProjectID', contract: 'DemoContractID', code: 'PT202610100956Y9BS', name: '测试示例-修饰蛋白组云分析', category: '修饰蛋白组云分析', created: '2026-10-10 09:56:28', status: '完成', type: '云分析', collab: true, members: [
    { id: 'owner-1', role: 'owner' }, { id: 'support-1', role: 'admin', initial: true }, { id: 'zhou-1', role: 'member' }, { id: 'lin-1', role: 'member' }
  ], visitorDownload: true },
  { id: 'single-cell', ticket: 'DemoProjectID', contract: 'DemoContractID', code: 'SC202609031329Z8DE', name: '测试示例-新版单细胞转录组分析', category: '新版单细胞转录组分析', created: '2026-09-03 13:29:41', status: '完成', type: '云分析', collab: true, shared: true, shareUserIds: ['xia-1'], members: [
    { id: 'owner-1', role: 'owner' }, { id: 'support-1', role: 'admin', initial: true }, { id: 'chen-1', role: 'member' }, { id: 'xia-1', role: 'member' }
  ], visitorDownload: true },
  { id: 'small-rna', ticket: 'DemoProjectID', contract: 'DemoContractID', code: 'TR202607290946X73M', name: '测试示例-农学SmallRNA分析', category: 'SmallRNA云分析', created: '2026-07-29 09:46:58', status: '完成', type: '云分析', collab: true, members: [
    { id: 'owner-1', role: 'owner' }, { id: 'support-1', role: 'admin', initial: true }, { id: 'li-1', role: 'member' }, { id: 'lin-1', role: 'member' }
  ], visitorDownload: true },
  { id: 'transcript-metab', ticket: 'DemoProjectID', contract: 'DemoContractID', code: 'TR2026070217342DUP', name: '测试示例-新版转录与代谢组联合分析', category: '新版转录与代谢组联合分析', created: '2026-07-02 17:34:06', status: '完成', type: '云分析', collab: true, members: [
    { id: 'owner-1', role: 'owner' }, { id: 'support-1', role: 'admin', initial: true }, { id: 'chen-1', role: 'admin' }, { id: 'zhou-1', role: 'member' }
  ], visitorDownload: true },
  { id: 'diversity-metab', ticket: 'DemoProjectID', contract: 'DemoContractID', code: 'MD202606151415PO0U', name: '测试示例-新版多样性与代谢组联合分析', category: '新版多样性与代谢组联合分析', created: '2026-06-15 14:15:33', status: '完成', type: '云分析', collab: true, members: [
    { id: 'owner-1', role: 'owner' }, { id: 'support-1', role: 'admin', initial: true }, { id: 'li-1', role: 'member' }, { id: 'xia-1', role: 'member' }
  ], visitorDownload: true },
  { id: 'visual', ticket: 'DemoProjectID', contract: 'DemoContractID', code: 'YT20261021008', name: '多组学数据可视化项目', category: '云图汇', created: '2026-10-21 10:08:00', status: '完成', type: '云图汇', collab: true, shared: true, shareUserIds: ['li-1'], members: [
    { id: 'owner-1', role: 'owner' }, { id: 'support-1', role: 'admin', initial: true },
    { id: 'chen-1', role: 'admin' }, { id: 'li-1', role: 'member' }, { id: 'zhou-1', role: 'member' }, { id: 'lin-1', role: 'member' }
  ], visitorDownload: true },
  { id: 'meta-01', ticket: 'PT20261019001', contract: 'CT2026019001', code: 'MT20261019001A', name: '肠道微生物16S多样性分析', category: '微生物多样性分析', created: '2026-10-19 14:20:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'meta-02', ticket: 'PT20261018002', contract: 'CT2026018002', code: 'MT20261018002B', name: '土壤微生物宏基因组测序', category: '宏基因组分析', created: '2026-10-18 09:35:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'rna-01', ticket: 'PT20261017003', contract: 'CT2026017003', code: 'RNA20261017001', name: '人肝癌组织转录组测序', category: '转录组云分析', created: '2026-10-17 16:40:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'rna-02', ticket: 'PT20261016004', contract: 'CT2026016004', code: 'RNA20261016002', name: '小鼠脑组织单细胞测序', category: '新版单细胞转录组分析', created: '2026-10-16 11:22:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'protein-01', ticket: 'PT20261015005', contract: 'CT2026015005', code: 'PT20261015001C', name: '血清定量蛋白组分析', category: '定量蛋白组云分析', created: '2026-10-15 10:10:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'protein-02', ticket: 'PT20261014006', contract: 'CT2026014006', code: 'PT20261014002D', name: '组织磷酸化修饰蛋白组', category: '修饰蛋白组云分析', created: '2026-10-14 15:30:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'metab-01', ticket: 'PT20261013007', contract: 'CT2026013007', code: 'MB20261013001E', name: '血浆非靶向代谢组分析', category: '非靶向代谢组分析', created: '2026-10-13 08:45:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'metab-02', ticket: 'PT20261012008', contract: 'CT2026012008', code: 'MB20261012002F', name: '尿液靶向代谢组检测', category: '靶向代谢组分析', created: '2026-10-12 13:55:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'multi-01', ticket: 'PT20261011009', contract: 'CT2026011009', code: 'MO20261011001G', name: '转录组与代谢组联合分析', category: '新版转录与代谢组联合分析', created: '2026-10-11 09:00:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'multi-02', ticket: 'PT20261010010', contract: 'CT2026010010', code: 'MO20261010002H', name: '多样性与代谢组联合分析', category: '新版多样性与代谢组联合分析', created: '2026-10-10 14:15:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'small-rna-01', ticket: 'PT20261009011', contract: 'CT2026090011', code: 'TR20261009001I', name: '植物SmallRNA测序分析', category: 'SmallRNA云分析', created: '2026-10-09 10:30:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'small-rna-02', ticket: 'PT20261008012', contract: 'CT2026080012', code: 'TR20261008002J', name: '动物circRNA测序分析', category: 'circRNA云分析', created: '2026-10-08 16:00:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'lnc-01', ticket: 'PT20261007013', contract: 'CT2026070013', code: 'LN20261007001K', name: '人全转录组测序（lncRNA）', category: 'lncRNA云分析', created: '2026-10-07 11:45:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'methy-01', ticket: 'PT20261006014', contract: 'CT2026060014', code: 'ME20261006001L', name: '全基因组甲基化测序', category: '甲基化云分析', created: '2026-10-06 09:20:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'chip-01', ticket: 'PT20261005015', contract: 'CT2026050015', code: 'CP20261005001M', name: 'ChIP-seq转录因子结合', category: 'ChIP-seq云分析', created: '2026-10-05 15:50:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'gw-01', ticket: 'PT20261004016', contract: 'CT2026040016', code: 'GW20261004001N', name: '全基因组关联分析（GWAS）', category: 'GWAS云分析', created: '2026-10-04 12:05:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'wes-01', ticket: 'PT20261003017', contract: 'CT2026030017', code: 'WE20261003001O', name: '全外显子组测序分析', category: 'WES云分析', created: '2026-10-03 10:40:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'visual-01', ticket: 'YT20261002001', contract: 'CT2026020018', code: 'YT20261002001P', name: '蛋白组数据可视化看板', category: '云图汇', created: '2026-10-02 14:30:00', status: '完成', type: '云图汇', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'visual-02', ticket: 'YT20261001002', contract: 'CT2026010019', code: 'YT20261001002Q', name: '微生物丰度热图可视化', category: '云图汇', created: '2026-10-01 09:15:00', status: '完成', type: '云图汇', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false },
  { id: 'qc-01', ticket: 'PT20260930001', contract: 'CT2026090001', code: 'QC20260930001R', name: 'RNA-seq数据质控分析', category: '数据质控分析', created: '2026-09-30 11:00:00', status: '完成', type: '云分析', collab: false, members: [{ id: 'owner-1', role: 'owner' }], visitorDownload: false }
];
const initialGroups = [
  { id: 'group-onco', name: '肿瘤早筛课题组', members: [
    { id: 'chen-1', role: 'admin' },
    { id: 'li-1', role: 'member' }, { id: 'zhou-1', role: 'member' }
  ]},
  { id: 'group-micro', name: '微生物多样性课题组', members: [
    { id: 'lin-1', role: 'member' }, { id: 'xia-1', role: 'member' }
  ]}
];
const storageKey = 'personalbio-project-collaboration-preview-v6-collab-records';
let memberPickerExamplesSeeded=false;
let managerMemberIds=null,groupProjectExamplesSeeded=false,groupInvitationExamplesSeeded=false,groupMemberExamplesSeeded=false,managerProjectOwnershipSeeded=false;
let projects, groups, collabRecords = [], deletedGroupIds = [], managerInvitationsSeeded = false, managerOwnedGroupsSeeded = false;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (!saved || !Array.isArray(saved.projects) || !Array.isArray(saved.groups)) throw new Error('无本地记录');
  projects = saved.projects; groups = saved.groups;
  groupProjectExamplesSeeded=saved.groupProjectExamplesSeeded===true;
  groupInvitationExamplesSeeded=saved.groupInvitationExamplesSeeded===true;
  groupMemberExamplesSeeded=saved.groupMemberExamplesSeeded===true;
  memberPickerExamplesSeeded=saved.memberPickerExamplesSeeded===true;
  managerProjectOwnershipSeeded=saved.managerProjectOwnershipSeeded===true;
  if(Array.isArray(saved.managerMemberIds))managerMemberIds=saved.managerMemberIds.filter(id=>typeof id==='string');
  managerInvitationsSeeded = saved.managerInvitationsSeeded === true;
  managerOwnedGroupsSeeded = saved.managerOwnedGroupsSeeded === true;
  deletedGroupIds = Array.isArray(saved.deletedGroupIds) ? saved.deletedGroupIds.filter(id=>typeof id==='string') : [];
  collabRecords = Array.isArray(saved.collabRecords) ? saved.collabRecords : [];
  if (Array.isArray(saved.directory)) directory = saved.directory;
  if (Array.isArray(saved.platformAccounts)) platformAccounts = saved.platformAccounts;
  if (Array.isArray(saved.demoMemberInstances)) demoMemberInstances = saved.demoMemberInstances;
} catch {
  projects=structuredClone(initialProjects);groups=structuredClone(initialGroups);
  // 仅首次打开提供示例协作，已有浏览器数据不新增授权、不重置。
  const analysisExample=projects.find(p=>p.id==='analysis');
  collabRecords=[{id:'demo-collab-analysis-onco',projectId:'analysis',projectName:analysisExample.name,code:analysisExample.code,initiatedBy:'owner-1',groupId:'group-onco',groupName:groups[0].name,members:structuredClone(groups[0].members),createdAt:'2026-10-27 10:00:00',status:'协作中'}];
}
const pendingExampleIds=new Set(pendingCollaborationExamples.map(p=>p.id));
projects=[...pendingCollaborationExamples.map(example=>projects.find(p=>p.id===example.id)||structuredClone(example)),...projects.filter(p=>!pendingExampleIds.has(p.id))];
const accountCatalog=new Map();
for(const u of [...demoPlatformAccounts,...platformAccounts,...directory]){
  if(isDemoMemberInstance(u))continue;
  const previous=accountCatalog.get(u.id)||{};
  // 缺失邮箱保持为空，旧版自动拼出的邮箱不能作为已绑定邮箱使用。
  const declared=demoPlatformAccounts.find(account=>account.id===u.id);
  const legacyEmail=`${String(u.account||u.id).replace(/[^a-zA-Z0-9._-]/g,'-')}@example.com`;
  let email=accountValue(u.email||previous.email||'');
  const emailBound=typeof u.emailBound==='boolean'?u.emailBound:previous.emailBound??(declared?.email===email?declared.emailBound:!!email&&email!==legacyEmail);
  if(email===legacyEmail&&!declared&&!emailBound)email='';
  accountCatalog.set(u.id,{...previous,...u,remark:savedMemberRemark(u)||savedMemberRemark(previous),phone:String(u.phone??previous.phone??'').trim(),account:String(u.account||'').trim(),email,emailBound:!!email&&emailBound});
}
platformAccounts=[...accountCatalog.values()];
const demoInstanceCatalog=new Map();
for(const u of [...demoMemberInstances,...directory.filter(isDemoMemberInstance)]){
  if(!isDemoMemberInstance(u))continue;
  demoInstanceCatalog.set(u.id,{...u,...accountCatalog.get(repeatableDemoAccountId),id:u.id,remark:u.remark||'',demoSourceId:repeatableDemoAccountId,defaultRole:defaultMemberRole(u),demoSequence:Number.isInteger(u.demoSequence)&&u.demoSequence>0?u.demoSequence:demoInstanceCatalog.size+1});
}
demoMemberInstances=[...demoInstanceCatalog.values()];
directory=directory.filter(u=>!isSupportPerson(u)).map(u=>({...u,...(isDemoMemberInstance(u)?demoInstanceCatalog.get(u.id):accountCatalog.get(u.id)),remark:u.remark||''}));
// 补齐历史成员别称；已有自定义备注优先，统一同步各页面使用的账号资料。
const persistedMemberRemarks=new Map();
for(const u of [...directory,...demoMemberInstances,...platformAccounts])if(savedMemberRemark(u)&&!persistedMemberRemarks.has(u.id))persistedMemberRemarks.set(u.id,savedMemberRemark(u));
const explicitMemberAliases=new Map();
for(const u of [...directory,...demoMemberInstances,...platformAccounts])if(u.memberAliasDefined===true&&!explicitMemberAliases.has(u.id))explicitMemberAliases.set(u.id,savedMemberRemark(u));
for(const u of [...directory,...demoMemberInstances,...platformAccounts,...projectSupportPeople]){
  if(explicitMemberAliases.has(u.id)){u.remark=explicitMemberAliases.get(u.id);u.memberAliasDefined=true;}
  else u.remark=persistedMemberRemarks.get(u.id)||memberRemark(u);
}
if(managerMemberIds===null)managerMemberIds=directory.map(u=>u.id);
if(!memberPickerExamplesSeeded){for(const u of memberPickerExamples)ensureDirectoryPerson(u.id);memberPickerExamplesSeeded=true;}
platformAccounts=platformAccounts.filter(u=>!isSupportPerson(u));
// 将旧版经课题组或直接邀请加入的支持人员迁为项目专属关联，保留已有项目访问。
for(const p of projects){
  const legacy=[...(p.members||[]),...(p.directCollabMembers||[]),...collabRecords.filter(r=>r.projectId===p.id).flatMap(r=>r.members||[])].find(isSupportPerson);
  if(!projectSupportPeople.some(u=>u.id===p.supportAssignment?.personId))p.supportAssignment=legacy?{personId:legacy.id,source:'legacy',addedAt:null}:null;
  p.supportContactId=p.supportAssignment?.personId||(projectSupportPeople.some(u=>u.id===p.supportContactId)?p.supportContactId:projectSupportAssignments[p.id])||null;
  p.members=(p.members||[]).filter(m=>!isSupportPerson(m));
  if(Array.isArray(p.directCollabMembers))p.directCollabMembers=p.directCollabMembers.filter(m=>!isSupportPerson(m));
  if(Array.isArray(p.shareUserIds))p.shareUserIds=p.shareUserIds.filter(id=>!isSupportPerson(id));
}
for(const g of groups)g.members=(g.members||[]).filter(m=>!isSupportPerson(m));
// 课题组归属：旧数据默认归当前项目拥有者，另补一个由同事创建并邀请当前账号加入的课题组，便于演示受邀视角。
for(const g of groups){if(!g.ownerId)g.ownerId='owner-1';if(!g.invitedAt)g.invitedAt=null;if(!g.createdAt)g.createdAt={'肿瘤早筛课题组':'2026-10-29 09:30:00','微生物多样性课题组':'2026-10-30 14:00:00'}[g.name]||'2026-10-29 09:30:00';g.members=(g.members||[]).filter(m=>m.id!==g.ownerId&&!isSupportPerson(m));}
groups=groups.filter(g=>(g.members||[]).length);
if(!deletedGroupIds.includes('group-joint')&&!groups.some(g=>g.id==='group-joint'))groups.push({id:'group-joint',name:'代谢组学联合课题组',ownerId:'chen-1',invitedAt:'2026-11-02 10:20:00',members:[{id:'owner-1',role:'member'},{id:'lin-1',role:'member'},{id:'xia-1',role:'member'}]});
if(groups.some(g=>g.id==='group-joint')&&!collabRecords.some(r=>r.groupId==='group-joint'))collabRecords.push({id:'record-group-joint-meta-01',projectId:'meta-01',projectName:'肠道微生物16S多样性分析',code:'MT20261019001A',initiatedBy:'chen-1',groupId:'group-joint',groupName:'代谢组学联合课题组',members:[{id:'owner-1',role:'member'},{id:'lin-1',role:'member'}],createdAt:'2026-11-02 10:30:00',updatedAt:'2026-11-02 10:30:00',status:'协作中'});
// 管理者受邀课题组示例仅补充一次，保留后续角色调整、移除与删除结果。
if(!managerInvitationsSeeded){
  const examples=[
    {id:'manager-joined-01',name:'肿瘤多组学联合课题组',ownerId:'chen-1',createdAt:'2026-11-03 09:30:00',invitedAt:'2026-11-05 10:20:00',members:[{id:'manager-1',role:'admin'},{id:'li-1',role:'member'},{id:'zhou-1',role:'member'}]},
    {id:'manager-joined-02',name:'肠道菌群协作课题组',ownerId:'lin-1',createdAt:'2026-11-04 14:00:00',invitedAt:'2026-11-06 14:30:00',members:[{id:'manager-1',role:'admin'},{id:'chen-1',role:'member'},{id:'xia-1',role:'member'}]},
    {id:'manager-joined-03',name:'临床样本研究课题组',ownerId:'zhou-1',createdAt:'2026-11-05 10:00:00',invitedAt:'2026-11-09 09:15:00',members:[{id:'manager-1',role:'admin'},{id:'lin-1',role:'member'},{id:'li-1',role:'member'}]}
  ];
  examples.forEach(g=>{if(!deletedGroupIds.includes(g.id)&&!groups.some(item=>item.id===g.id))groups.push(g);});
  managerInvitationsSeeded=true;
}
if(!managerOwnedGroupsSeeded){
  const examples=[
    {id:'manager-owned-01',name:'肿瘤数据分析课题组',ownerId:'manager-1',createdAt:'2026-11-07 09:30:00',members:[{id:'chen-1',role:'admin'},{id:'li-1',role:'member'},{id:'zhou-1',role:'member'}]},
    {id:'manager-owned-02',name:'微生物研究课题组',ownerId:'manager-1',createdAt:'2026-11-08 14:00:00',members:[{id:'lin-1',role:'member'},{id:'xia-1',role:'member'}]}
  ];
  examples.forEach(g=>{if(!deletedGroupIds.includes(g.id)&&!groups.some(item=>item.id===g.id))groups.push(g);});
  managerOwnedGroupsSeeded=true;
}
// 将课题组的旧 visitor 角色归为成员，项目授权单独处理。
for(const g of groups){
  for(const member of [...(g.members||[]),...(g.supportInvitations||[])]){
    if(!groupRoles.includes(member.role))member.role='member';
  }
}
for(const r of collabRecords)r.members=(r.members||[]).filter(m=>!isSupportPerson(m));
for(const p of projects){if(p.name==='测试示例-定量蛋白组分析')p.name='测试示例-定量蛋白组云分析';if(p.name==='测试示例-农学 SmallRNA分析')p.name='测试示例-农学SmallRNA分析';}
for(const p of projects){p.shareUserIds=[...new Set(Array.isArray(p.shareUserIds)?p.shareUserIds:[])];p.shared=!!(p.shared||p.shareUserIds.length);}
for(const p of projects)if(!Array.isArray(p.files))p.files=[];
// 历史记录没有发起人时，保留授权并按原项目所有者补充来源。
for(const r of collabRecords){if(!r.initiatedBy)r.initiatedBy=projects.find(p=>p.id===r.projectId)?.members.find(m=>m.role==='owner')?.id||'owner-1';}
// 历史项目的直接授权与课题组授权分开保存；取消或编辑一处授权不会留下过期权限。
for(const p of projects){
  if(!Array.isArray(p.managerUserIds))p.managerUserIds=(p.members||[]).some(m=>m.id==='owner-1'&&m.role==='owner')?['manager-1']:[];
  if(!Array.isArray(p.directCollabMembers))p.directCollabMembers=(p.members||[]).filter(m=>m.role!=='owner'&&!collabRecords.some(r=>r.projectId===p.id&&(r.members||[]).some(x=>x.id===m.id))).map(m=>({...m}));
  p.hasCollaborated=!!(p.hasCollaborated||p.collab||p.directCollabMembers.length||collabRecords.some(r=>r.projectId===p.id));
  rebuildProjectMembers(p);
}
seedGroupInvitationExamples();
seedGroupMemberExamples();
seedGroupProjectExamples();
normalizeManagerProjectExamples();
// 无取消记录时使用独立示例，不修改或保存任何项目的实际授权。
const supportRevocationDemo={id:'demo-support-revoked',ticket:'DEMO-TICKET',contract:'DEMO-CONTRACT',code:'DEMO-SUPPORT-01',name:'授权状态演示项目（示例）',category:'定量蛋白组云分析',type:'云分析',status:'完成',members:[],files:[]};
projects.push(supportRevocationDemo);
for(const g of groups)g.name=g.name.replaceAll('空'+'间','课题组');
for(const r of collabRecords)if(r.groupName)r.groupName=r.groupName.replaceAll('空'+'间','课题组');
let projectMenuOpen=true,supportListMenuOpen=true;
let supportUserId=projectSupportPeople.some(u=>u.id===previewParams.get('supportUser'))?previewParams.get('supportUser'):'support-1';
let collaborationGroupPresetId=null, collabDraftProjectIds=[],spaceTab='joined',groupProjectId=null,aliasEditId=null;
let page = 'spaces', activeProjectId = 'analysis', tab = 'data', listTab = 'mine', identity = 'owner', search = '', projectTicketSearch = '', projectCodeSearch = '', selectedProjectIds = [], modal = null, toastTimer, confirmationTimer, returnFocus = null;
identity=previewRoleAliases[previewParams.get('role')]||(document.body.hasAttribute('data-start-support-view')?'support':'owner');
if(!previewParams.get('role')&&document.body.hasAttribute('data-start-collaboration-analysis')){if(document.body.hasAttribute('data-start-manager-analysis')){identity='manager';}else{identity='member';recipientUserId='xia-1';}}
if(previewAccounts().some(u=>u.id===previewParams.get('user')&&u.id!=='owner-1'))recipientUserId=previewParams.get('user');
let detailOrigin = { page: 'spaces', listTab: 'mine' };
let filePath=[],selectedFileIds=[];
let openProjectSearch=null;
let supportListPage=1,supportPageSize=10,supportAuthFilter='all';
const supportAuthFilterOptions={all:'全部',authorized:'已授权',revoked:'已取消授权'};
const main = document.getElementById('main'), modalRoot = document.getElementById('modalRoot'), confirmRoot = document.getElementById('confirmRoot');
function saveAll() { try { localStorage.setItem(storageKey, JSON.stringify({ projects:projects.filter(p=>p!==supportRevocationDemo), groups, collabRecords, directory, managerMemberIds, platformAccounts, demoMemberInstances, deletedGroupIds, managerInvitationsSeeded, managerOwnedGroupsSeeded, groupProjectExamplesSeeded,groupInvitationExamplesSeeded,groupMemberExamplesSeeded,managerProjectOwnershipSeeded,memberPickerExamplesSeeded })); } catch { notify('浏览器未允许保存，当前操作将在本次浏览期间生效'); } }
function project() { return projects.find(p => p.id === activeProjectId) || projects[0]; }
function group(id) { return groups.find(g => g.id === id); }
function person(id) { return projectSupportPeople.find(d=>d.id===id) || directory.find(d => d.id === id) || demoMemberInstances.find(d=>d.id===id) || platformAccounts.find(d=>d.id===id) || { name: '未知成员', phone: '', account: '' }; }
function ensureDirectoryPerson(id) { if(isSupportPerson(id))return;const u=platformAccounts.find(u=>u.id===id)||demoMemberInstances.find(u=>u.id===id);if(u&&!directory.some(d=>d.id===id))directory.push({...u}); }
function previewAccounts() { return [...platformAccounts,...demoMemberInstances]; }
function memberAccountIsUnique(id) { const u=person(id);return resolvePlatformAccount(u.account,'account').user?.id===(isDemoMemberInstance(u)?u.demoSourceId:id); }
function defaultMemberRole(user) { return projectRoles.includes(user?.defaultRole)?user.defaultRole:'member'; }
function selectedMemberRole() { return 'member'; }
function memberForAddition(user,defaultRole=defaultMemberRole(user)) {
  if(!isRepeatableDemoAccount(user))return {...user,defaultRole};
  const demoSequence=demoMemberInstances.reduce((max,u)=>Math.max(max,u.demoSequence),0)+1;
  const id='demo-member-'+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2));
  const instance={...user,id,demoSourceId:user.id,demoSequence,defaultRole,remark:modal?.remark||memberRemark(user)};
  demoMemberInstances.push(instance);
  return instance;
}
function isDirectoryOwner(id) { return id==='owner-1'||projects.some(p=>p.members.some(m=>m.id===id&&m.role==='owner')); }
function safe(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
function currentUserId() { return identity==='support'?supportUserId:identity==='member'?recipientUserId:identityUsers[identity]||'owner-1'; }
function isProjectManagementView() { return identity==='owner'||identity==='manager'; }
function isManagementView() { return isProjectManagementView()||identity==='support'; }
function projectRecords(p) { return collabRecords.filter(r=>r.projectId===p.id); }
function mergeProjectMembers(members) {
  const out=new Map(),rank={visitor:1,member:2,admin:3,owner:4};
  for(const m of members){const item={...m,role:isSupportPerson(m)&&m.role!=='owner'?'admin':m.role};if(!out.has(m.id)||(rank[item.role]||0)>(rank[out.get(m.id).role]||0))out.set(m.id,item);}
  return [...out.values()];
}
function rebuildProjectMembers(p) {
  const staff=assignedProjectSupportPeople(p);
  // 支持工作台保留自己的项目范围；项目协作授权状态由单独的分配字段记录。
  p.supportWorkspaceAccountIds=[...new Set([...(p.supportWorkspaceAccountIds||[]),...Object.keys(p.technicalSupportRevocations||{}),...staff.map(user=>user.id)])];
  const managers=(p.managerUserIds||[]).map(id=>({id,role:'admin',projectManager:true}));
  const excluded=new Set(p.exitedUserIds||[]);
  p.members=mergeProjectMembers([...(p.members||[]).filter(m=>m.role==='owner'),...managers,...projectRecords(p).flatMap(r=>r.members||[]).filter(m=>!isSupportPerson(m)),...(p.directCollabMembers||[]).filter(m=>!isSupportPerson(m)),...staff.map(u=>({id:u.id,role:'admin',projectSupport:true}))]).filter(m=>!excluded.has(m.id));
  p.collab=projectRecords(p).some(r=>(r.members||[]).length>0)||(p.directCollabMembers||[]).length>0;
}

function assignedProjectSupportPeople(p) {
  return projectSupportPeople.filter(u=>[p.supportAssignment?.personId,p.technicalSupportAssignment?.personId].includes(u.id));
}
function projectTechnicalSupportPerson(p) { return assignedProjectSupportPeople(p).find(u=>u.supportType==='technical'); }
function defaultTechnicalSupportPerson(p) { return projectSupportPeople.find(u=>u.id===p.supportContactId&&u.supportType==='technical')||projectSupportPeople.find(u=>u.supportType==='technical'); }
function projectSupportPerson(p) { return projectSupportPeople.find(u=>u.id===(p.supportAssignment?.personId||p.supportContactId)); }
function canAddProjectSupport(p) { return !!p&&canManageProjectMembers(p); }

function addProjectSupport(id) {
  const p=projects.find(p=>p.id===id);
  if(!canAddProjectSupport(p))return notify('仅项目拥有者或管理者可为本项目添加支持人员');
  if(p.supportAssignment)return notify('本项目已添加支持人员');
  const user=projectSupportPerson(p);if(!user)return notify('该项目暂未分配支持人员');
  p.exitedUserIds=(p.exitedUserIds||[]).filter(id=>id!==user.id);
  p.supportAssignment={personId:user.id,source:'project',addedAt:new Date().toISOString(),addedBy:currentUserId()};
  rebuildProjectMembers(p);saveAll();render();notify(`${supportTypes[user.supportType]} ${user.name} 已添加至本项目`);
}
function projectSupportAction(p) {
  if(!canAddProjectSupport(p))return '';
  const user=projectSupportPerson(p),added=!!p.supportAssignment;
  const label=added?'已添加':user?`添加${supportTypes[user.supportType]}`:'暂未分配支持';
  const title=user?`${supportTypes[user.supportType]}：${user.name}（${user.account}）`:'此项目暂未分配支持人员';
  return `<button class="btn quiet small project-support-button ${added?'project-action-done':''}" data-add-project-support="${safe(p.id)}" ${added||!user?'disabled':''} title="${safe(title)}" aria-label="${safe(label+' · '+title)}">${icon(added?'check':'person')}${label}</button>`;
}
function renderProjectSupport(p) {
  return assignedProjectSupportPeople(p).map(user=>`<section class="project-support-detail" aria-label="项目支持人员" data-project-support="${safe(p.id)}"><span class="project-support-icon">${icon('person')}</span><div><span class="project-support-type">${supportTypes[user.supportType]}</span><strong>${safe(user.name)}</strong><small>${safe(user.account)} · ${safe(accountContact(user,'',true).value)}</small></div><span class="project-support-status">已添加</span></section>`).join('');
}

function projectAccessRole(p) { return p?.members.find(m=>m.id===currentUserId())?.role||null; }
function projectListIdentity(p) { const role=projectAccessRole(p);return role==='owner'?'owner':role==='admin'&&!isProjectSupportViewer()?'manager':role==='visitor'?'visitor':role?'collaborator':'shared'; }

function collaborationState(p) { return p.collab?'active':p.hasCollaborated?'cancelled':'never'; }
function canExitProject(p) { return !!p&&projectAccessRole(p)!=='owner'&&!(p.exitedUserIds||[]).includes(currentUserId())&&(!!projectAccessRole(p)||(p.shareUserIds||[]).includes(currentUserId())); }

function openExitProject(projectId) {
  const p=projects.find(x=>x.id===projectId);
  if(!canExitProject(p))return notify(projectAccessRole(p)==='owner'?'项目拥有者不能退出项目':'当前账号未参与该项目');
  modal={type:'project-exit',projectId,parent:modal?.type==='collab'?structuredClone(modal):null};
  showModal();
}

function showProjectExitModal() {
  const p=projects.find(x=>x.id===modal.projectId);
  if(!canExitProject(p))return closeModal();
  modalFrame('退出项目','确认后只解除你的项目权限，无需移交。',`<div class="share-project-card"><span class="share-project-icon">${icon('folder')}</span><div><strong>${safe(p.name)}</strong><small>${safe(p.code)}</small></div></div><div class="share-cancel-warning">${icon('info')}<div><strong>确认退出「${safe(p.name)}」？</strong><p>项目拥有者继续负责管理；项目数据、分析记录、其他成员权限，以及你的课题组关系和其他项目均保留。</p></div></div>`,'<button class="btn" data-close>取消</button><button class="btn danger" data-confirm-project-exit>确认退出</button>');
}

function confirmExitProject() {
  const p=projects.find(x=>x.id===modal?.projectId);
  if(!canExitProject(p))return closeModal();
  const uid=currentUserId();
  p.exitedUserIds=[...new Set([...(p.exitedUserIds||[]),uid])];
  p.members=p.members.filter(m=>m.id!==uid);
  p.directCollabMembers=p.directCollabMembers.filter(m=>m.id!==uid);
  p.managerUserIds=(p.managerUserIds||[]).filter(id=>id!==uid);
  p.shareUserIds=p.shareUserIds.filter(id=>id!==uid);
  p.shared=p.shareUserIds.length>0;
  if(p.supportAssignment?.personId===uid)p.supportAssignment=null;
  if(p.technicalSupportAssignment?.personId===uid)p.technicalSupportAssignment=null;
  collabRecords.forEach(r=>{if(r.projectId===p.id)r.members=(r.members||[]).filter(m=>m.id!==uid);});
  const parent=modal.parent;rebuildProjectMembers(p);saveAll();closeModal();selectedProjectIds=selectedProjectIds.filter(id=>id!==p.id);
  if(activeProjectId===p.id){page='spaces';tab='data';filePath=[];selectedFileIds=[];}
  render();if(parent&&mySpaces().some(g=>g.id===parent.groupId)){parent.selectedProjectIds=parent.selectedProjectIds.filter(id=>id!==p.id);delete parent.projectDrafts?.[p.id];modal=parent;showModal();}notify('已退出当前项目');
}

function canManageProject(p) { return !!p&&['owner','admin'].includes(projectAccessRole(p)); }

function isProjectSupportViewer() { return isSupportPerson(person(currentUserId())); }
function isTechnicalSupportViewer() { return person(currentUserId()).supportType==='technical'; }
function canManageProjectMembers(p) { return canManageProject(p)&&!isProjectSupportViewer(); }
// 项目分享同样只由项目拥有者操作：支持人员可以查看项目，不能指定或取消共享用户。
function canManageProjectShare(p) { return canManageProject(p)&&!isProjectSupportViewer(); }
function canConfigureCollaboration(p) { return canManageProjectMembers(p); }
function receivedCollabRecords() {
  const uid=currentUserId();
  return collabRecords.filter(r=>{
    const p=projects.find(p=>p.id===r.projectId);
    return p&&projectAccessRole(p)!=='owner'&&r.initiatedBy!==uid&&(r.members||[]).some(m=>m.id===uid);
  });
}
function isReceivedProject(p) { return !!projectAccessRole(p)&&projectAccessRole(p)!=='owner'; }
function personalProjects() { return projects.filter(p=>!!projectAccessRole(p)); }
function manageableProjects() { return projects.filter(canManageProject); }
function sharedProjects() { return projects.filter(p=>!(p.exitedUserIds||[]).includes(currentUserId())&&p.shared&&(projectAccessRole(p)==='owner'||p.shareInitiatedBy===currentUserId()||p.shareUserIds.includes(currentUserId()))); }

function supportProjects() {
  const uid=currentUserId();
  const list=projects.filter(p=>!(p.exitedUserIds||[]).includes(uid)&&p.supportWorkspaceAccountIds?.includes(uid));
  if(person(uid).supportType!=='technical')return list;
  const revoked=list.find(p=>p.technicalSupportRevocations?.[uid]&&!hasSupportAssignment(p,uid));
  return revoked?[revoked,...list.filter(p=>p!==revoked)]:[supportRevocationDemo,...list];
}
function hasSupportAssignment(p,uid) { return assignedProjectSupportPeople(p).some(user=>user.id===uid); }
function visibleProjects() { if(isProjectSupportViewer())return supportProjects();const shared=new Set(sharedProjects().map(p=>p.id));return projects.filter(p=>projectAccessRole(p)||shared.has(p.id)); }
function canManage() { return !isProjectSupportViewer()&&(page==='detail'?canManageProject(project()):true); }

function canManageGroups() { return isProjectManagementView()||identity==='member'; }
function canCreateGroups() { return !isProjectSupportViewer()||isTechnicalSupportViewer(); }

function seedGroupInvitationExamples() {
  if(groupInvitationExamplesSeeded)return;
  const viewers=['owner-1','manager-1','li-1',...projectSupportPeople.map(u=>u.id)];
  const roles=['admin','member','visitor'],names=['生物标志物联合研究课题组','临床样本协作课题组','多组学结果复核课题组'];
  viewers.forEach((uid,n)=>{
    roles.forEach((role,i)=>{
      const id='invited-role-example-'+uid+'-'+role;
      if(deletedGroupIds.includes(id)||groups.some(g=>g.id===id))return;
      const support=isSupportPerson(uid),ownerId='chen-1';
      const members=[{id:'zhou-1',role:'member'},{id:'lin-1',role:'member'}];
      const groupRole=role==='admin'?'admin':'member';
      if(!support)members.unshift({id:uid,role:groupRole});
      groups.push({id,name:names[i]+'（'+(n+1)+'）',ownerId,members,createdAt:'2026-11-12 10:00:00',invitedAt:'2026-11-13 09:00:00',exampleInviteUserId:uid,exampleInviteRole:role,supportInvitations:support?[{id:uid,role:groupRole}]:[]});
    });
  });
  groupProjectExamplesSeeded=false;
  groupInvitationExamplesSeeded=true;
}
function seedGroupMemberExamples() {
  if(groupMemberExamplesSeeded)return;
  const demoIds=new Set(['group-onco','group-micro','group-joint','manager-owned-01','manager-owned-02','manager-joined-01','manager-joined-02','manager-joined-03']);
  for(const u of groupRosterExampleAccounts){ensureDirectoryPerson(u.id);if(!managerMemberIds.includes(u.id))managerMemberIds.push(u.id);}
  for(const g of groups.filter(g=>demoIds.has(g.id)||g.id.startsWith('invited-role-example-'))){
    groupRosterExampleAccounts.forEach((u,i)=>{if(!g.members.some(m=>m.id===u.id))g.members.push({id:u.id,role:i===0?'admin':'member'});});
  }
  groupMemberExamplesSeeded=true;
}
function seedGroupProjectExamples() {
  if(groupProjectExamplesSeeded)return;
  const titles=['临床样本转录组分析','多组学联合研究','肠道菌群测序分析'];
  for(const g of groups){
    for(let i=0;i<3;i++){
      const id='group-project-example-'+g.id+'-'+(i+1);
      if(projects.some(p=>p.id===id))continue;
      const code='PB20261113'+String(projects.length+1).padStart(4,'0');
      const roster=g.members.map((m,n)=>({id:m.id,role:m.id===g.exampleInviteUserId?g.exampleInviteRole:m.id==='manager-1'?'admin':['admin','member','visitor'][(i+n)%3]}));
      const projectOwnerId=g.ownerId==='manager-1'?'owner-1':g.ownerId;
      const p={id,ticket:'KT20261113'+String(projects.length+1).padStart(4,'0'),contract:'CT20261113',code,name:titles[i]+' · '+g.name,category:['转录组分析','多组学分析','微生物组分析'][i],created:'2026-11-13 09:00:00',status:'完成',type:'云分析',collab:true,hasCollaborated:true,members:[{id:projectOwnerId,role:'owner'}],managerUserIds:g.ownerId==='manager-1'?['manager-1']:[],directCollabMembers:[],shareUserIds:[],shared:false,files:[],visitorDownload:false,supportAssignment:null,supportContactId:'support-1'};
      projects.push(p);
      const support=g.supportInvitations?.[0];
      if(support){p.supportAssignment={personId:support.id,source:'group-invitation',addedAt:'2026-11-13 09:00:00'};p.supportContactId=support.id;}
      collabRecords.push({id:'record-'+id,projectId:id,projectName:p.name,code,initiatedBy:g.ownerId,groupId:g.id,groupName:g.name,members:roster,createdAt:'2026-11-13 09:00:00',status:'协作中'});
      rebuildProjectMembers(p);
    }
  }
  groupProjectExamplesSeeded=true;
}
// 修正管理者示例：创建课题组不代表拥有其中的项目；已有退出与真实转交结果保留。
function normalizeManagerProjectExamples() {
  if(managerProjectOwnershipSeeded)return;
  for(const p of projects.filter(p=>/^group-project-example-manager-owned-0[12]-/.test(p.id))){
    if((p.exitedUserIds||[]).includes('owner-1')||p.members.some(m=>m.role==='owner'&&m.id!=='manager-1'))continue;
    const manager=p.members.find(m=>m.id==='manager-1');
    if(manager?.role==='owner'){manager.role='admin';p.managerUserIds=[...new Set([...(p.managerUserIds||[]),'manager-1'])];}
    p.members.push({id:'owner-1',role:'owner'});p.ownerUserId='owner-1';rebuildProjectMembers(p);
  }
  managerProjectOwnershipSeeded=true;
}
function chooseRoleLanding() { page=isProjectSupportViewer()?'support-projects':'spaces';if(page==='support-projects')projectMenuOpen=true;spaceTab='joined';supportListPage=1;supportAuthFilter='all'; }

function switchPreviewRole(next,userId=null) {
  if(!Object.hasOwn(previewRoleNames,next))return;
  closeModal();identity=next;resetProjectSearch();
  if(next==='support'&&projectSupportPeople.some(u=>u.id===userId))supportUserId=userId;
  if(next==='member'&&userId&&previewAccounts().some(u=>u.id===userId&&u.id!=='owner-1'))recipientUserId=userId;
  search='';selectedProjectIds=[];collaborationGroupPresetId=null;collabDraftProjectIds=[];spaceTab='joined';filePath=[];selectedFileIds=[];tab='data';
  chooseRoleLanding();
  try{const url=new URL(location.href);url.searchParams.set('role',identity);if(identity==='member')url.searchParams.set('user',recipientUserId);else url.searchParams.delete('user');if(identity==='support')url.searchParams.set('supportUser',supportUserId);else url.searchParams.delete('supportUser');history.replaceState(null,'',url);}catch{}
  render();notify(`已切换为${previewRoleNames[identity]}：${person(currentUserId()).name}`);
}
function renderRolePreview() {
  const viewer=person(currentUserId()),support=identity==='support';
  document.querySelector('.sidebar').classList.toggle('technical-support-navigation',support);
  document.getElementById('supportListNavGroup').hidden=!support;
  document.getElementById('supportListSubnav').innerHTML=support?'<button class="nav-item nav-sub-item" data-nav="spaces"><span class="nav-sub-dot"></span>受邀课题组</button>':'';
  document.getElementById('projectMenuLabel').textContent=support?'项目管理':'课题组管理';
  const subnav=document.getElementById('projectSubnav');
  subnav.innerHTML=support?`<button class="nav-item nav-sub-item" data-nav="support-projects"><span class="nav-sub-dot"></span>${supportPageTitle}</button>`:'<button class="nav-item nav-sub-item" data-nav="spaces"><span class="nav-sub-dot"></span>课题组管理</button><button class="nav-item nav-sub-item" data-nav="team"><span class="nav-sub-dot"></span>成员管理</button>';
  subnav.setAttribute('aria-label',support?'项目管理导航':'课题组与成员管理');
  document.querySelector('[data-project-menu] .nav-icon').innerHTML=icon(support?'folder':'people');
  document.getElementById('navProjectCount').hidden=support;
  document.querySelectorAll('[data-preview-role]').forEach(button=>{const active=button.dataset.previewRole===identity;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
  document.getElementById('rolePreviewCaption').textContent=support?'查看本人项目和课题组':identity==='member'?'可创建课题组、添加成员，并查看受邀课题组':'可管理拥有或受邀管理的项目';
  document.getElementById('currentRoleLabel').textContent=`${support?supportTypes[viewer.supportType]:previewRoleNames[identity]} · ${viewer.name}`;
  document.getElementById('recipientAccountControl').hidden=identity!=='member';
  const select=document.getElementById('recipientSelect');
  select.innerHTML=previewAccounts().filter(u=>u.id!=='owner-1').map(u=>`<option value="${safe(u.id)}" ${u.id===recipientUserId?'selected':''}>${safe(u.name)}${safe(demoMemberLabel(u))}</option>`).join('');
  document.getElementById('supportAccountControl').hidden=!support;
  document.getElementById('supportSelect').innerHTML=projectSupportPeople.map(u=>`<option value="${safe(u.id)}" ${u.id===supportUserId?'selected':''}>${safe(u.name)} · ${supportTypes[u.supportType]}</option>`).join('');
}

function notify(message) { const el = document.getElementById('toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3000); }
function syncRecords(pid) {
  const p=projects.find(x=>x.id===pid);if(!p)return;
  const selected=new Map(p.members.map(m=>[m.id,m]));
  projectRecords(p).forEach(r=>{r.members=(r.members||[]).filter(m=>selected.has(m.id)).map(m=>({...m,role:selected.get(m.id).role}));});
  p.directCollabMembers=p.directCollabMembers.filter(m=>selected.has(m.id)).map(m=>({...m,role:selected.get(m.id).role}));
  collabRecords=collabRecords.filter(r=>r.projectId!==pid||r.members.some(m=>m.role!=='owner'));
  rebuildProjectMembers(p);
}
function navigate(next, options = {}) {
  if(next==='members')next='team';
  const support=isProjectSupportViewer();
  if(['projects','group-projects','visual'].includes(next))next=support?'support-projects':'spaces';
  if(support&&['team','groups'].includes(next))next='support-projects';
  if(next==='support-projects'&&!support)next='spaces';
  if(!['team','groups','spaces','support-projects','detail','analysis-result'].includes(next))next=support?'support-projects':'spaces';
  if(next==='spaces'&&!options.preserveSpaceTab)spaceTab='joined';
  if(next==='support-projects'){supportListPage=1;supportAuthFilter='all';}
  if(support&&next==='spaces')supportListMenuOpen=true;else projectMenuOpen=true;
  page=next;search='';resetProjectSearch();render();window.scrollTo({top:0,behavior:'instant'});
}

function canManageCollaborationMembers() { return page==='detail'&&canManageProjectMembers(project()); }
function projectMemberList(p=project()) { return p.members.filter(m=>!isSupportPerson(m)); }
function authorizedProjectMembers(p) { return projectMemberList(p).filter(m=>projectRoles.includes(m.role)); }
function memberRoleLabel(role,names) { return `<span class="member-role-label" data-role="${safe(role)}">${safe(names[role]||'—')}</span>`; }
function openProjectDetail(id, recordId = null, origin = 'projects') {
  const target = projects.find(p => p.id === id);
  if (!target||!visibleProjects().some(p=>p.id===id))return notify('当前身份没有该项目的查看权限');
  const sourceTab=page==='projects'?listTab:projectAccessRole(target)==='owner'?'mine':projectAccessRole(target)?'received':'shared';
  if(['mine','received'].includes(sourceTab)&&!projectAccessRole(target))return notify('当前账号未被邀请参与该项目');
  closeModal();
  detailOrigin={page:origin==='spaces'?'spaces':'projects',listTab:sourceTab,spaceTab};
  activeProjectId = target.id;
  tab = 'data';filePath=[];selectedFileIds=[];
  navigate('detail');
}
function heading(title, subtitle, actions = '') { return `<div class="page-heading"><div><h1>${title}</h1>${subtitle?`<p>${subtitle}</p>`:''}</div>${actions ? `<div class="heading-actions">${actions}</div>` : ''}</div>`; }
function emptyState(title, subtitle = '', action = '') { return `<div class="empty-icon">${icon('folder')}</div><strong>${title}</strong><p>${subtitle}</p>${action}`; }
function memberRoster(g, max = 3, readOnly = false) {
  const {members}=g;
  if(!members.length)return '<span class="roster-empty">暂无成员</span>';
  const editable=!readOnly&&canEditGroupRoles(g),overflow=members.length>max;
  const label=editable?'修改角色':overflow?'查看全部':'查看名单';
  const item=m=>`<span class="roster-item">${memberIdentity(person(m.id))}</span>`;
  const tools=`<div class="roster-overflow">${overflow?`<span>共 ${members.length} 人</span>`:''}<button type="button" class="roster-view-all${editable?' roster-edit-roles':''}" data-group-member-preview="${safe(g.id)}" ${readOnly?'data-roster-read-only':''} aria-label="${label}：${safe(g.name)}">${label}</button></div>`;
  return `<div class="roster roster-compact">${members.slice(0,max).map(item).join('')}${tools}</div>`;
}
function searchField(id, label) { return `<label class="search-wrap">${icon('search')}<input id="${id}" type="search" placeholder="${label}" aria-label="${label}" value="${safe(search)}"></label>`; }
function tableFooter(count, noun='个项目') { return `<div class="table-footer"><span>共 ${count} ${noun}${count ? `，显示全部 ${count} 条` : ''}</span><div class="page-info"><span>全部记录</span><button disabled aria-label="上一页">‹</button><span class="page-chip">1</span><button disabled aria-label="下一页">›</button></div></div>`; }
function pageFoot(text) { return `<p class="list-foot">${icon('info')}${text}</p>`; }
function projectColumnSearch(id,label,value) {
  const open=openProjectSearch===id;
  return `<div class="project-search-control"><button type="button" class="project-search-toggle ${value?'is-active':''} ${open?'is-open':''}" data-project-search="${id}" aria-label="搜索${label}" aria-expanded="${open}" aria-controls="${id}Panel" title="搜索${label}${value?'：'+safe(value):''}">${icon('search')}</button><div class="project-column-search-panel" id="${id}Panel" ${open?'':'hidden'}><label class="project-column-search">${icon('search')}<input id="${id}" type="search" placeholder="搜索${label}" aria-label="搜索${label}" value="${safe(value)}" autocomplete="off"></label><button type="button" class="project-column-search-reset" data-clear-project-search="${id}">重置</button></div></div>`;
}
function closeProjectSearch() { const id=openProjectSearch;openProjectSearch=null;const panel=document.getElementById(id+'Panel');if(panel)panel.hidden=true;const button=main.querySelector(`[data-project-search="${id}"]`);if(button){button.setAttribute('aria-expanded','false');button.classList.remove('is-open');} }
function positionProjectSearch() {
  if(!openProjectSearch)return;
  const button=main.querySelector(`[data-project-search="${openProjectSearch}"]`),panel=document.getElementById(openProjectSearch+'Panel');if(!button||!panel)return;
  const rect=button.getBoundingClientRect(),width=panel.offsetWidth,height=panel.offsetHeight;
  panel.style.left=Math.max(16,Math.min(rect.right-width,innerWidth-width-16))+'px';
  const top=rect.bottom+height+8<=innerHeight?rect.bottom+8:rect.top-height-8;
  panel.style.top=Math.max(12,Math.min(top,innerHeight-height-12))+'px';
}
function resetProjectSearch() { projectTicketSearch='';projectCodeSearch='';openProjectSearch=null; }
function filteredProjects() {
  const ticket=projectTicketSearch.trim().toLowerCase(),code=projectCodeSearch.trim().toLowerCase();
  const source=listTab==='mine'?personalProjects().filter(p=>projectAccessRole(p)==='owner'):listTab==='received'?personalProjects().filter(isReceivedProject):sharedProjects();
  return source.filter(p=>String(p.ticket||'').toLowerCase().includes(ticket)&&String(p.code||'').toLowerCase().includes(code));
}

function supportProjectOwner(p) { return person(p.members.find(m=>m.role==='owner')?.id||p.ownerUserId||'owner-1'); }
function technicalSupportStatusTag(active) {
  return `<span class="technical-auth-badge${active?'':' is-revoked'}">${active?'已授权':'已取消授权'}</span>`;
}
function supportAuthorizationHeading() {
  const filterId='supportAuthFilter',open=openProjectSearch===filterId,active=supportAuthFilter!=='all';
  return `<div class="support-auth-heading"><span>授权状态</span><span class="support-auth-info"><button type="button" class="support-auth-help" data-support-auth-help aria-label="查看授权状态说明" aria-expanded="false" aria-controls="supportAuthHelp" aria-describedby="supportAuthHelp">?</button><span class="support-auth-tooltip" id="supportAuthHelp" role="tooltip"><span><strong>已授权：</strong>技术支持参与客户项目协作，数据归入客户账户。</span><span><strong>取消授权：</strong>技术支持可正常查看和分析，数据归入技术支持账户。</span></span></span><div class="project-search-control support-auth-filter-control"><button type="button" class="project-search-toggle support-auth-filter ${active?'is-active':''} ${open?'is-open':''}" data-project-search="${filterId}" aria-label="筛选授权状态：${supportAuthFilterOptions[supportAuthFilter]}" aria-expanded="${open}" aria-controls="${filterId}Panel" title="筛选授权状态：${supportAuthFilterOptions[supportAuthFilter]}">${icon('filter')}</button><div class="project-column-search-panel support-auth-filter-panel" id="${filterId}Panel" role="group" aria-label="授权状态筛选" ${open?'':'hidden'}>${Object.entries(supportAuthFilterOptions).map(([value,label])=>`<button type="button" class="support-auth-filter-option${value===supportAuthFilter?' is-selected':''}" data-support-auth-filter="${value}" aria-pressed="${value===supportAuthFilter}" ${value===supportAuthFilter?`id="${filterId}"`:''}><span>${label}</span>${value===supportAuthFilter?icon('check'):''}</button>`).join('')}</div></div></div>`;
}
function renderSupportProjects() {
  const uid=currentUserId(),all=supportProjects();
  const q=accountValue(search),ticket=accountValue(projectTicketSearch),code=accountValue(projectCodeSearch);
  const matched=all.filter(p=>(supportAuthFilter==='all'||(hasSupportAssignment(p,uid)?'authorized':'revoked')===supportAuthFilter)&&accountValue(p.ticket).includes(ticket)&&accountValue(p.code).includes(code)&&
    [p.ticket,p.contract,p.code,p.name,p.category,supportProjectOwner(p).account].some(value=>accountValue(value).includes(q)));
  const pageCount=Math.max(1,Math.ceil(matched.length/supportPageSize));
  supportListPage=Math.max(1,Math.min(pageCount,supportListPage));
  const start=(supportListPage-1)*supportPageSize,list=matched.slice(start,start+supportPageSize);
  const row=p=>{
    const active=hasSupportAssignment(p,uid);
    return `<tr data-support-project-row="${safe(p.id)}" data-support-status="${active?'authorized':'revoked'}">
    <td><div class="support-ticket"><span class="support-reference-link">${safe(p.ticket)}</span><button class="copy-ticket" type="button" data-copy-ticket="${safe(p.id)}" aria-label="复制开题单号 ${safe(p.ticket)}" title="复制开题单号">${icon('copy')}</button></div></td>
    <td><span class="support-reference-link">${safe(p.contract)}</span></td>
    <td><button type="button" class="support-reference-link" data-support-project-analysis="${safe(p.id)}" title="查看分析记录">${safe(p.code)}</button></td>
    <td class="support-auth-cell">${technicalSupportStatusTag(active)}</td>
    <td class="support-name-cell"><span class="support-project-name" title="${safe(p.name)}">${safe(p.name)}</span></td>
    <td>${safe(p.category)}</td><td>${safe(supportProjectOwner(p).account||'—')}</td>
    <td class="support-fixed-actions"><div class="support-project-actions"><button type="button" class="support-open-button" data-support-project-detail="${safe(p.id)}" title="项目数据" aria-label="查看 ${safe(p.name)} 项目数据">${icon('folder')}<span>项目数据</span></button><span aria-hidden="true" class="support-action-divider"></span><button type="button" class="support-open-button" data-support-project-analysis="${safe(p.id)}" title="分析记录" aria-label="查看 ${safe(p.name)} 分析记录">${icon('chart')}<span>分析记录</span></button></div></td>
  </tr>`;
  };
  const pageButtons=Array.from({length:pageCount},(_,i)=>`<button type="button" class="support-page-button${supportListPage===i+1?' active':''}" data-support-list-page="${i+1}" ${supportListPage===i+1?'aria-current="page"':''}>${i+1}</button>`).join('');
  return `<div class="page support-project-page" data-screen-label="${supportPageTitle}">${heading(supportPageTitle,'查看当前账号负责的项目及授权状态。')}
  <section class="support-project-surface surface">
    <div class="support-project-toolbar"><div class="support-project-toolbar-title"><h2>支持项目 <span class="support-project-count">${all.length}</span></h2></div><div class="support-project-toolbar-actions">${searchField('supportProjectSearch','搜索项目名称、编号或平台用户')}<button type="button" class="btn support-refresh" data-refresh-support-projects>${icon('refresh')}刷新</button></div></div>
    <div class="table-shell support-project-table"><div class="table-scroll"><table><colgroup><col class="support-col-ticket"><col class="support-col-contract"><col class="support-col-code"><col class="support-col-auth"><col class="support-col-name"><col class="support-col-category"><col class="support-col-user"><col class="support-col-action"></colgroup><thead><tr>
      <th><div class="project-column-heading">开题单号${projectColumnSearch('projectTicketSearch','开题单号',projectTicketSearch)}</div></th><th>合同编号</th><th><div class="project-column-heading">项目编号${projectColumnSearch('projectCodeSearch','项目编号',projectCodeSearch)}</div></th><th scope="col" class="support-auth-cell">${supportAuthorizationHeading()}</th><th scope="col" class="support-name-cell">项目名称</th><th>产品类型</th><th>平台用户</th><th class="support-fixed-actions">操作</th>
    </tr></thead><tbody>${list.map(row).join('')||`<tr><td colspan="8" class="empty-cell">${emptyState(all.length?'未找到匹配的项目':'暂无支持项目',all.length?(supportAuthFilter==='all'?'试试其他项目名称或编号。':'试试其他授权状态或搜索条件。'):'当前账号还没有负责的项目。')}</td></tr>`}</tbody></table></div></div>
    <div class="support-pagination"><span>共有 ${matched.length} 条，每页 ${supportPageSize} 条</span><button type="button" class="support-page-button support-page-arrow" data-support-list-page="${supportListPage-1}" ${supportListPage<=1?'disabled':''} aria-label="上一页">‹</button>${pageButtons}<button type="button" class="support-page-button support-page-arrow" data-support-list-page="${supportListPage+1}" ${supportListPage>=pageCount?'disabled':''} aria-label="下一页">›</button><label class="support-page-size"><select id="supportPageSize" aria-label="每页显示条数">${[10,20,50].map(n=>`<option value="${n}" ${n===supportPageSize?'selected':''}>${n} 条/页</option>`).join('')}</select></label></div>
  </section></div>`;
}
function openSupportProject(id,directAnalysis=false) {
  if(!isProjectSupportViewer()||!supportProjects().some(p=>p.id===id))return notify('该项目不在当前账号的项目列表中');
  const supportListState={search,projectTicketSearch,projectCodeSearch,authFilter:supportAuthFilter,page:supportListPage};
  closeModal();activeProjectId=id;tab='data';filePath=[];selectedFileIds=[];
  detailOrigin={page:'support-projects',listTab:'received',supportListState,analysisDirect:directAnalysis};
  if(directAnalysis)return showResultPreview();
  navigate('detail');
}

async function copyProjectTicket(id) {
  const value=projects.find(p=>p.id===id)?.ticket;if(!value)return;
  let copied=false;
  try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);copied=true;}}catch{}
  if(!copied){const field=document.createElement('textarea');field.value=value;field.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(field);field.select();try{copied=document.execCommand('copy');}catch{}field.remove();}
  notify(copied?'开题单号已复制':'复制未成功，请手动选中开题单号复制');
}
function projectCell(p, i = 0) { return `<div class="project-title-cell"><span class="project-mark ${['','lavender','sand','blue'][i%4]}">${icon(p.id==='single-cell'?'grid':p.id==='visual'?'chart':'folder')}</span><div><button class="project-name" data-open-project="${safe(p.id)}">${safe(p.name.replace(/^测试示例-/,'').replace(/^测试示例—/,''))}</button><span class="project-code">${safe(p.code)}</span></div></div>`; }
function groupVisibleProjects(g) {
  const ids=new Set(groupCollabRecords(g).map(r=>r.projectId));
  return projects.filter(p=>ids.has(p.id)&&!!projectAccessRole(p));
}
function canEditGroupProjectRoles(g,p) {
  return canEditGroupRoles(g)&&canConfigureCollaboration(p);
}
function groupProjectNames(g,list) {
  const links=items=>items.map(p=>`<button class="group-project-name-link" data-project-analysis="${safe(p.id)}" title="${safe(p.name)}">${safe(p.name)}</button>`).join('');
  return list.length?`<div class="group-project-names">${links(list.slice(0,2))}${list.length>2?`<details class="group-project-more" data-group-project-more="${safe(g.id)}"><summary><span class="project-more-label">更多（共 ${list.length} 个项目）</span><span class="project-less-label">收起</span></summary><div class="group-project-extra">${links(list.slice(2))}</div></details>`:''}</div>`:'<span class="fixed">暂无可访问项目</span>';
}
function canAuthorizeGroupProjects(g) { return canEditGroupRoles(g)&&manageableProjects().some(canConfigureCollaboration); }
function groupProjectActionLabel(g) { return canAuthorizeGroupProjects(g)?'授权项目':'查看项目'; }

function groupInvitationRole(g) {
  const invitations=isProjectSupportViewer()?g.supportInvitations:g.members;
  const role=invitations?.find(m=>m.id===currentUserId())?.role;
  return groupRoles.includes(role)?role:'member';
}
function mySpaces() {
  const me=currentUserId();
  if(isProjectSupportViewer()){
    const technical=isTechnicalSupportViewer();
    return groups.filter(g=>!(g.exitedUserIds||[]).includes(me)&&(technical&&(g.ownerId===me||g.supportInvitations?.some(m=>m.id===me))||groupVisibleProjects(g).length>0));
  }
  return groups.filter(g=>(g.ownerId||'owner-1')===me||g.members.some(m=>m.id===me));
}
function renderSpaces() {
  const me=currentUserId(),all=mySpaces(),joined=all.filter(g=>g.ownerId!==me),owned=all.filter(g=>g.ownerId===me),showOwned=canCreateGroups(),ownTab=showOwned&&spaceTab==='owned';
  const pageTitle=isProjectSupportViewer()?'受邀课题组':'课题组管理';
  const q=search.trim().toLowerCase(),list=(ownTab?owned:joined).filter(g=>{
    const text=ownTab?g.name:`${g.name} ${person(g.ownerId).account} ${person(g.ownerId).name} ${groupVisibleProjects(g).map(p=>p.name).join(' ')}`;
    return text.toLowerCase().includes(q);
  });
  const row=g=>{
    const linkedProjects=ownTab?[]:groupVisibleProjects(g);
    const memberActions=canEditGroupRoles(g)?(ownTab
      ?`<button class="btn quiet small" data-group-members="${safe(g.id)}">成员管理</button>`
      :`<button class="btn quiet small text-primary" data-add-group-roster="${safe(g.id)}">添加成员</button>`):'';
    return `<tr data-group-row="${safe(g.id)}"><td><span class="group-name-text">${safe(g.name)}</span></td>${ownTab?'':`<td>${safe(person(g.ownerId).account)}</td><td><span class="role-pill ${groupInvitationRole(g)}" data-group-identity="${safe(g.id)}">${groupRoleNames[groupInvitationRole(g)]}</span></td><td class="group-project-names-cell">${groupProjectNames(g,linkedProjects)}</td>`}<td class="space-member-column">${memberRoster(g,3,!ownTab)}</td><td class="date-cell">${safe((ownTab?g.createdAt:g.invitedAt)||'—')}</td><td><div class="table-actions group-actions"><button class="btn ${canAuthorizeGroupProjects(g)?'primary':'quiet'} small" data-project-authorization="${safe(g.id)}">${groupProjectActionLabel(g)}</button>${memberActions}${groupDeleteButton(g)}${canExitGroup(g)?`<button class="btn quiet small danger" data-exit-group="${safe(g.id)}">退出课题组</button>`:''}</div></td></tr>`;
  };
  return `<div class="page" data-screen-label="${pageTitle}">${heading(pageTitle,isProjectSupportViewer()?(showOwned?'查看受邀加入和自己创建的课题组。':'查看受邀加入的课题组。'):'先创建课题组和成员，再通过项目授权查看项目、设置参与成员及权限。',ownTab&&canCreateGroups()?'<button class="btn primary" data-create-group>创建课题组</button>':'')}
  <div class="team-management-tabs" role="tablist"><button role="tab" data-space-tab="joined" class="${!ownTab?'active':''}" aria-selected="${!ownTab}">受邀加入<span class="tab-count">${joined.length}</span></button>${showOwned?`<button role="tab" data-space-tab="owned" class="${ownTab?'active':''}" aria-selected="${ownTab}">我创建的<span class="tab-count">${owned.length}</span></button>`:''}</div>
  <section class="surface"><div class="surface-top"><h2 class="surface-title">${ownTab?'我创建的课题组':'受邀加入的课题组'}</h2></div><div class="toolbar">${searchField('spaceSearch',ownTab?'搜索课题组名称':'搜索课题组、创建者或项目名称')}</div><div class="table-shell space-table ${ownTab?'owned-space-table':'joined-space-table'}"><div class="table-scroll"><table><thead><tr><th>课题组</th>${ownTab?'':'<th>创建者</th><th>我的身份</th><th>项目名称</th>'}<th class="space-member-column">${ownTab?'成员名单':'课题组成员名单'}</th><th class="date-cell">${ownTab?'创建时间':'加入时间'}</th><th>操作</th></tr></thead><tbody>${list.map(row).join('')||`<tr><td colspan="${ownTab?4:7}" class="empty-cell">${emptyState('暂无课题组','创建课题组或等待邀请加入。')}</td></tr>`}</tbody></table></div></div>${tableFooter(list.length,'个课题组')}</section>${pageFoot(isProjectSupportViewer()?'可通过「查看项目」查看当前账号在课题组内可访问的项目。':ownTab?'通过「授权项目」查看项目及管理成员的项目权限。':'加入课题组后，可通过「授权项目」单独授予项目权限。')}</div>`;
}

function openProjectAuthorization(id) {
  const g=mySpaces().find(g=>g.id===id);
  if(!g)return notify('当前账号未加入该课题组');
  const list=groupVisibleProjects(g),editable=canAuthorizeGroupProjects(g);
  modal={type:'collab',groupId:id,selectedGroupIds:[id],selectedProjectIds:list.map(p=>p.id),projectDrafts:{},lockedGroup:true,projectQuery:'',readOnly:!editable};
  refreshCollabSelection();showModal();
}
function openGroupProjectDetail(id, directAnalysis=false) {
  const p=projects.find(p=>p.id===id);
  if(!p||!projectAccessRole(p))return notify('当前账号没有该项目的查看权限');
  const collabReturn=modal?.type==='collab'?{draft:structuredClone(modal),userId:currentUserId()}:null;
  if(directAnalysis){
    activeProjectId=id;
    detailOrigin={page:'spaces',listTab:projectAccessRole(p)==='owner'?'mine':'received',spaceTab,analysisDirect:true};
  }else{
    openProjectDetail(id,null,'spaces');
  }
  if(collabReturn)detailOrigin.collabReturn=collabReturn;
  if(directAnalysis)return showResultPreview();
}
function backToProjectOrigin() {
  const origin=detailOrigin;
  if(origin.page==='support-projects'&&isProjectSupportViewer()){
    const state=origin.supportListState||{};page='support-projects';projectMenuOpen=true;
    search=state.search||'';projectTicketSearch=state.projectTicketSearch||'';projectCodeSearch=state.projectCodeSearch||'';supportListPage=state.page||1;supportAuthFilter=Object.hasOwn(supportAuthFilterOptions,state.authFilter)?state.authFilter:'all';openProjectSearch=null;
    render();window.scrollTo({top:0,behavior:'instant'});return;
  }
  if(origin.spaceTab)spaceTab=origin.spaceTab;
  navigate(origin.page,{preserveSpaceTab:true});
  if(origin.collabReturn){
    const {draft,userId}=origin.collabReturn;
    if(!mySpaces().some(g=>g.id===draft.groupId))return;
    if(userId!==currentUserId())return openProjectAuthorization(draft.groupId);
    modal=draft;showModal();
  }
}

function renderGroups() {
  const q = search.trim().toLowerCase();
  const mine=groups.filter(g=>(g.ownerId||'owner-1')===currentUserId());
  const list = mine.filter(g=>`${g.name} ${g.members.map(m=>person(m.id).name).join(' ')}`.toLowerCase().includes(q));
  return `<div class="page group-management-page" data-screen-label="课题组列表">${heading('课题组管理','把志同道合的人聚在一起，让每一次协作更高效。',`<button class="btn" data-nav="team">${icon('back')}返回成员列表</button><button class="btn primary" data-create-group ${!canCreateGroups()?'disabled':''}>${icon('plus')}添加课题组</button>`)}
    <section class="surface"><div class="surface-top"><h2 class="surface-title">我的课题组 <span class="tab-count">${mine.length}</span></h2><span class="surface-caption">一个课题组，一次专注的探索</span></div><div class="toolbar">${searchField('groupSearch','搜索课题组名称或成员')}<span class="small-count">共 ${list.length} 个课题组</span></div>
    <div class="table-shell group-table"><div class="table-scroll"><table><thead><tr><th>课题组</th><th>成员名单</th><th class="table-actions-column">操作</th></tr></thead><tbody>${list.map(g=>`<tr><td><div class="group-cell"><span class="group-emblem">${icon('people')}</span><div><strong>${safe(g.name)}</strong><small>${g.members.length} 位成员 · 科研协作</small></div></div></td><td>${memberRoster(g)}</td><td><div class="table-actions group-actions"><button class="btn primary small" data-group-members="${g.id}" ${!canManageGroups()?'disabled':''}>成员管理</button>${groupDeleteButton(g)}</div></td></tr>`).join('')||`<tr><td colspan="3" class="empty-cell">${emptyState('还没有课题组','点击“添加课题组”，邀请成员一起探索。')}</td></tr>`}</tbody></table></div></div>${tableFooter(list.length,'个课题组')}</section></div>`;
}
function renderTeam() { return isProjectSupportViewer()?renderSpaces():renderMemberDirectory(); }

function renderMemberDirectory() {
  const q=search.trim().toLowerCase();
  const list=memberDirectoryForViewer().filter(d=>!isSupportPerson(d)&&!isDirectoryOwner(d.id)&&accountSearchText(d).includes(q));
  return `<div class="page member-directory-page" data-screen-label="成员列表">${heading('成员管理','',`<button class="btn" data-nav="spaces">课题组管理</button>${canCreateGroups()?`<button class="btn" data-create-group>${icon('plus')}添加课题组</button>`:''}<button class="btn primary" data-add-directory ${!canManageGroups()?'disabled':''}>${icon('plus')}添加成员</button>`)}
    <section class="surface"><div class="surface-top"><h2 class="surface-title">所有成员 <span class="tab-count">${list.length}</span></h2><span class="surface-caption">云平台账号信息</span></div><div class="toolbar">${searchField('memberSearch',isEnglishVersion?'Search username, email or remark':'搜索用户名、手机号、邮箱或成员别称')}<span class="small-count">共 ${list.length} 位成员</span></div>
    <div class="table-shell directory-table"><div class="table-scroll"><table><thead><tr><th>${isEnglishVersion?'Account info':'账号信息'}</th><th>成员别称</th><th class="directory-actions-column">操作</th></tr></thead><tbody>${list.map(d=>`<tr data-directory-member="${safe(d.id)}"><td class="member-account">${memberAccountStack(d)}</td><td class="member-remark-cell">${memberAliasCell(d)}</td><td class="directory-actions-column"><div class="directory-row-actions"><button class="btn quiet small danger" data-remove-directory="${safe(d.id)}" ${!canRemoveDirectoryPerson(d.id)?'disabled':''} title="${isDirectoryOwner(d.id)?'项目所有者不可移除':'从成员库移除，并收回可管理的课题组与项目关联'}" aria-label="移除成员${safe(memberIdentifier(d))}">移除成员</button></div></td></tr>`).join('')||`<tr><td colspan="3" class="empty-cell">${emptyState('未找到匹配的成员','试试其他用户名、手机号、邮箱或成员别称。')}</td></tr>`}</tbody></table></div></div>${tableFooter(list.length,'位成员')}</section>${pageFoot(identity==='manager'?'移除成员会收回你可管理的课题组与项目关联；受邀课题组中的成员关系和授权保留。':'移除成员会同步退出其所在课题组与协作项目；不删除对方的云平台账号。')}</div>`;
}
function renderDetail() {
  const p=project();
  return `<div class="page project-detail-page" data-screen-label="项目详情"><button class="back-link" data-back-project-list>${icon('back')}返回${detailOrigin.page==='support-projects'?supportPageTitle:detailOrigin.page==='spaces'?(isProjectSupportViewer()?'受邀课题组':'课题组管理'):{mine:'课题组项目',received:'课题组项目',shared:'课题组项目',collab:'协作项目'}[detailOrigin.listTab]+'列表'}</button>
    <section class="reference-detail-summary"><div class="reference-detail-title"><span class="detail-project-icon">${icon(p.type==='云图汇'?'chart':'folder')}</span><div><h1>${safe(p.name)}</h1><span class="reference-detail-status">状态：${safe(p.status)}</span></div></div>
    <dl><dt>开题单号</dt><dd><span class="ticket-cell"><span class="ticket-link">${safe(p.ticket)}</span><button class="copy-ticket" data-copy-ticket="${p.id}" aria-label="复制开题单号 ${safe(p.ticket)}">${icon('copy')}</button></span></dd></dl><dl><dt>合同号</dt><dd>${safe(p.contract)}</dd></dl><dl><dt>云平台项目编号</dt><dd>${safe(p.code)}</dd></dl><div class="detail-project-actions"><button class="btn primary detail-result-button" data-show-result>查看结果</button>${projectSupportAction(p)}</div></section>
    ${renderProjectSupport(p)}
    <div class="detail-download-banner"><span>下载派森诺云盘，一键下载全部项目数据。</span><button class="btn" data-cloud-download>${icon('download')}下载派森诺云盘</button></div>
    ${detailOrigin.listTab==='shared'?`<div class="shared-detail-context">分享人：${safe(person(p.shareInitiatedBy||p.members.find(m=>m.role==='owner')?.id||'owner-1').name)}<span>仅查看原始分析结果</span></div>`:''}
    <section class="surface project-detail-content">${renderProjectFiles(p)}</section></div>`;
}
function currentProjectFiles() { return project().files.filter(f=>(f.parentId||null)===(filePath.at(-1)||null)); }
function renderProjectFiles(p) {
  const files=currentProjectFiles();
  return `<div class="project-file-manager"><div class="data-toolbar"><button class="btn" data-delete-selected-files ${!canManage()||!selectedFileIds.length?'disabled':''}>${icon('trash')}删除${selectedFileIds.length?`（${selectedFileIds.length}）`:''}</button><button class="btn text-primary" data-create-folder ${!canManage()?'disabled':''}>${icon('folder')}新建文件夹</button><span class="file-demo-note">示例文件操作，保存在当前浏览器</span></div>
    <nav class="file-breadcrumb" aria-label="文件目录"><button data-file-path="-1">根目录</button>${filePath.map((id,i)=>`<span>›</span><button data-file-path="${i}">${safe(p.files.find(f=>f.id===id)?.name||'文件夹')}</button>`).join('')}</nav>
    <div class="table-shell project-file-table"><div class="table-scroll"><table><thead><tr><th class="check-cell"><input type="checkbox" data-select-all-files aria-label="全选当前目录文件" ${files.length&&files.every(f=>selectedFileIds.includes(f.id))?'checked':''}></th><th>文件名称</th><th>大小</th><th>项目分析时间</th><th>创建者</th><th>操作</th></tr></thead><tbody>${files.map(f=>`<tr><td class="check-cell"><input type="checkbox" data-select-file="${safe(f.id)}" ${selectedFileIds.includes(f.id)?'checked':''} aria-label="选择文件夹 ${safe(f.name)}"></td><td><button class="file-folder-name" data-open-folder="${safe(f.id)}">${icon('folder')}${safe(f.name)}</button></td><td>—</td><td class="date-cell">${safe(f.createdAt)}</td><td>${safe(f.creator)}</td><td><button class="btn quiet small danger" data-delete-file="${safe(f.id)}" ${!canManage()?'disabled':''}>删除</button></td></tr>`).join('')||`<tr><td colspan="6" class="empty-cell">${emptyState('暂无数据','可新建文件夹，整理项目分析数据。')}</td></tr>`}</tbody></table></div></div>${tableFooter(files.length,'项')}</div>`;
}
function render() {
  const support=isProjectSupportViewer();
  if(support&&['team','groups'].includes(page))page='support-projects';
  if(page==='support-projects'&&!support)page='spaces';
  if(!['team','groups','spaces','support-projects','detail','analysis-result'].includes(page))page=support?'support-projects':'spaces';
  if(detailOrigin.page!=='support-projects')detailOrigin.page='spaces';
  if(page==='analysis-result'){
    const p=project();
    if(!visibleProjects().some(item=>item.id===p.id)){page=support?'support-projects':'spaces';}
    else {
      const backLabel=detailOrigin.analysisDirect?(detailOrigin.page==='support-projects'?`返回${supportPageTitle}`:detailOrigin.collabReturn?'返回项目协作':support?'返回受邀课题组':'返回课题组管理'):'返回项目详情';
      const uid=currentUserId(),viewer=person(uid),supportView=isProjectSupportViewer(),assignedSupport=assignedProjectSupportPeople(p).filter(user=>user.supportType==='technical');
      const participants=[...authorizedProjectMembers(p).map(member=>({...person(member.id),id:member.id,projectRole:member.role})),...assignedSupport.map(user=>({...user,projectRole:'support'}))];
      const role=viewer.supportType==='technical'?'support':viewer.supportType?'aftersales':projectAccessRole(p);
      const normalAccess=detailOrigin.listTab!=='shared'&&!supportView;
      const technicalSupport=role==='support';
      const recordAccount=technicalSupport?(hasSupportAssignment(p,uid)?'customer':'support'):undefined;
      AnalysisResult.mount({project:p,viewer:{...viewer,id:uid,projectRole:role},participants,isSupportMember:id=>projectSupportPeople.some(user=>user.id===id&&user.supportType==='technical'),onlyOwnRecords:supportView,recordAccount,getMemberRemark:id=>memberRemark(person(id)),canRenameRecords:normalAccess&&['owner','admin','member'].includes(role),canSubmit:technicalSupport||(normalAccess&&['owner','admin','member'].includes(role)),canManageRecords:normalAccess&&canManageProject(p),onViewerChange:switchAnalysisViewer,onBack:backFromAnalysis,backLabel});
      return;
    }
  }
  AnalysisResult.unmount();
  renderRolePreview();
  if(listTab==='collab')listTab='mine';
  if(page==='detail'&&(support?!supportProjects().some(p=>p.id===activeProjectId):(['mine','received'].includes(detailOrigin.listTab)&&!projectAccessRole(project()))||(detailOrigin.listTab==='shared'&&!sharedProjects().some(p=>p.id===activeProjectId)))){page=support?'support-projects':detailOrigin.page;listTab='mine';tab='data';search='';}
  const viewer=person(currentUserId());
  document.querySelector('.side-user strong').textContent=viewer.name;
  document.body.classList.remove('reference-mode');
  const renderers={team:renderTeam,groups:renderGroups,spaces:renderSpaces,'support-projects':renderSupportProjects,detail:renderDetail};
  const projectScroll=main.querySelector('[data-screen-label="项目列表"] .table-scroll')?.scrollLeft||0;
  main.innerHTML=(renderers[page]||renderSpaces)();

  const labels={team:'成员管理',groups:'课题组管理',spaces:support?'受邀课题组':'课题组管理','support-projects':supportPageTitle,detail:'项目详情'};
  const navPage=page==='detail'?(detailOrigin.page==='support-projects'?'support-projects':'spaces'):page;
  const nested=['projects','team','groups','spaces','support-projects'].includes(navPage);
  document.getElementById('crumb').innerHTML=`${support?(navPage==='spaces'?'项目列表':'项目管理'):'工作课题组'} <span>/</span> <strong>${labels[navPage]||'课题组管理'}</strong>`;
  document.querySelectorAll('[data-nav]').forEach(n=>{const active=n.dataset.nav===(navPage==='groups'?'team':navPage);n.classList.toggle('active',active);if(n.closest('.side-nav')){if(active)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current');}});
  const menu=document.getElementById('projectSubnav'),menuButton=document.querySelector('[data-project-menu]');
  menu.hidden=!projectMenuOpen;menuButton.setAttribute('aria-expanded',String(projectMenuOpen));menuButton.classList.toggle('directory-active',nested&&(!support||navPage==='support-projects'));
  const supportListMenu=document.querySelector('[data-support-list-menu]');
  document.getElementById('supportListSubnav').hidden=!supportListMenuOpen;
  supportListMenu.setAttribute('aria-expanded',String(supportListMenuOpen));supportListMenu.classList.toggle('directory-active',support&&navPage==='spaces');
  document.getElementById('navProjectCount').textContent=mySpaces().length;
  if(page==='support-projects')positionProjectSearch();
  const selectAll=main.querySelector('[data-select-all-projects]');
  if(selectAll){const list=filteredProjects().filter(canConfigureCollaboration);const count=list.filter(p=>selectedProjectIds.includes(p.id)).length;selectAll.checked=!!list.length&&count===list.length;selectAll.indeterminate=count>0&&count<list.length;selectAll.disabled=!list.length;}
}
function modalFrame(title, subtitle, body, footer, wide=false) {
  if(modalRoot.hidden) returnFocus=document.activeElement;
  document.querySelector('.app-shell').inert=true;
  document.body.style.overflow='hidden';
  modalRoot.hidden=false;
  const modalClass=modal?.type==='group-projects-view'?'group-projects-view-modal':modal?.type==='collab'?'collaboration-modal':modal?.type==='group-create'?'group-create-modal':['add','directory-add','member-alias-edit'].includes(modal?.type)?'member-account-modal':['group-members','group-roles'].includes(modal?.type)?'group-members-modal':'';
  modalRoot.innerHTML=`<div class="modal ${wide?'modal-wide':''} ${modalClass}" role="dialog" aria-modal="true" aria-label="${safe(title)}"><div class="modal-head"><div><h2>${title}</h2>${subtitle?`<p>${subtitle}</p>`:''}</div><button class="modal-close" data-close aria-label="关闭">×</button></div><div class="modal-body">${body}</div><div class="modal-foot">${footer}</div></div>`;
  const initialField=modalRoot.querySelector('input:not(:disabled),select:not(:disabled)')||modalRoot.querySelector('[data-close]');
  initialField?.focus({preventScroll:true});
}
function closeConfirmation() {
  clearTimeout(confirmationTimer); confirmRoot.hidden=true; confirmRoot.textContent=''; modalRoot.inert=false; if(modal) modal.pendingUser=null;
}
function closeModal() { closeConfirmation(); modal=null; modalRoot.hidden=true; modalRoot.innerHTML=''; document.querySelector('.app-shell').inert=false; document.body.style.overflow=''; if(returnFocus?.isConnected) returnFocus.focus(); }
function dismissModal() {
  if(!modal?.parent)return closeModal();
  const parent=modal.parent,focus=modal.parentFocus;
  closeConfirmation();modal=parent;showModal();
  if(focus)modalRoot.querySelector(focus)?.focus({preventScroll:true});
}

function rolesRadio(selected='member') {
  return `<div class="role-choices">${projectRoles.map(r=>`<label class="role-option ${r}"><input type="radio" name="role" value="${r}" ${selected===r?'checked':''}><span class="role-icon">${icon(roleIcons[r])}</span><span><strong>${roleNames[r]}</strong><small>${roleDescriptions[r]}</small></span></label>`).join('')}</div>`;
}

function openAdd(target='project',groupId=null) { if(target==='project'?!canManageCollaborationMembers():!canEditGroupMembers(group(groupId)))return notify('当前角色不能添加成员');modal={type:'add',target,groupId,lookupKey:'account',lookupValue:'',remark:'',error:''};showModal(); }
function openGroupCreate(parent=null) { if(!canCreateGroups()) return notify('当前身份不能添加课题组'); modal={type:'group-create',name:'',members:[],roleDrafts:new Map(),memberQuery:'',selectedQuery:'',selectedOnly:false,error:'',memberError:'',parent,parentFocus:'[data-new-collab-group]'}; showModal(); }
function groupCollabRecords(g) { return collabRecords.filter(r=>r.groupId===g.id||(!r.groupId&&r.groupName===g.name)); }
function groupProjectMembers(g,p) {
  const excluded=new Set([...(p.exitedUserIds||[]),...p.members.filter(m=>m.role==='owner').map(m=>m.id)]);
  const members=groupCollabRecords(g).filter(r=>r.projectId===p.id).flatMap(r=>r.members||[]);
  return mergeProjectMembers(members).filter(m=>projectRoles.includes(m.role)&&!excluded.has(m.id)&&!isSupportPerson(m));
}
function canEditGroupMembers(g) { return !!g&&canManageGroups()&&(g.ownerId||'owner-1')===currentUserId(); }
function canEditGroupRoles(g) { return !!g&&!isProjectSupportViewer()&&((g.ownerId||'owner-1')===currentUserId()||g.members.some(m=>m.id===currentUserId()&&m.role==='admin')); }

function canRemoveGroupMember(g,id) { return canEditGroupRoles(g)&&id!==(g.ownerId||'owner-1')&&id!==currentUserId(); }

function groupAddMemberCandidates(g) {
  if(!canEditGroupRoles(g))return [];
  const inGroup=new Set(g.members.map(m=>m.id));
  return memberDirectoryForViewer().filter(u=>!inGroup.has(u.id)&&!isSupportPerson(u)&&!isDirectoryOwner(u.id)&&u.id!==g.ownerId&&u.id!==currentUserId());
}
function canDeleteGroup(g) { return canEditGroupMembers(g); }
function canRemoveDirectoryPerson(id) { return isProjectManagementView()&&!isDirectoryOwner(id); }
function groupDeleteButton(g) { return canDeleteGroup(g)?`<button type="button" class="btn quiet small danger" data-delete-group="${safe(g.id)}" aria-label="删除课题组${safe(g.name)}">删除课题组</button>`:''; }
function groupDeletionRecords(g) { return groupCollabRecords(g); }
function canExitGroup(g) {
  return !!g&&g.ownerId!==currentUserId()&&mySpaces().some(item=>item.id===g.id);
}
function openExitGroup(id) {
  const choices=mySpaces().filter(canExitGroup),g=group(id);
  if(!choices.length||id&&!canExitGroup(g))return notify('当前账号未受邀加入该课题组');
  modal={type:'group-exit',groupId:id||choices[0].id};
  if(choices.length===1)return confirmExitGroup();
  showModal();
}
function showGroupExitModal() {
  const choices=mySpaces().filter(canExitGroup),g=group(modal.groupId);
  if(!g||!canExitGroup(g))return closeModal();
  modalFrame('退出课题组','请选择要退出的一个课题组。',`<label class="field"><span class="field-label">课题组名称</span><select id="exitGroupSelect">${choices.map(item=>`<option value="${safe(item.id)}" ${item.id===g.id?'selected':''}>${safe(item.name)}</option>`).join('')}</select></label><p class="member-library-note">退出后收回所选课题组授予你的项目权限；其他课题组、其他来源的授权及项目数据均保留。</p>`,'<button class="btn" data-close>取消</button><button class="btn danger" data-confirm-group-exit>退出所选课题组</button>');
}
function confirmExitGroup() {
  if(modal?.type!=='group-exit')return;
  const g=group(document.getElementById('exitGroupSelect')?.value||modal.groupId);if(!canExitGroup(g))return closeModal();
  const uid=currentUserId(),records=groupDeletionRecords(g),ids=new Set(records.map(r=>r.projectId));
  g.members=g.members.filter(m=>m.id!==uid);
  g.supportInvitations=(g.supportInvitations||[]).filter(m=>m.id!==uid);
  g.exitedUserIds=[...new Set([...(g.exitedUserIds||[]),uid])];
  records.forEach(r=>{r.members=(r.members||[]).filter(m=>m.id!==uid);});
  ids.forEach(id=>{
    const p=projects.find(p=>p.id===id);if(!p)return;
    if(p.supportAssignment?.personId===uid&&p.supportAssignment.source==='group-invitation'&&!groups.some(other=>other.id!==g.id&&!(other.exitedUserIds||[]).includes(uid)&&(other.supportInvitations||[]).some(m=>m.id===uid)&&groupDeletionRecords(other).some(r=>r.projectId===id)))p.supportAssignment=null;
    rebuildProjectMembers(p);
  });
  saveAll();closeModal();spaceTab='joined';render();notify(`已退出课题组「${g.name}」`);
}
function openGroupDelete(id) {
  const g=group(id);if(!canDeleteGroup(g))return notify('只有课题组创建者可以删除该课题组');
  modal={type:'group-delete',groupId:g.id};showModal();
}
function showGroupDeleteModal() {
  const g=group(modal.groupId);if(!canDeleteGroup(g))return closeModal();
  const affected=[...new Set(groupDeletionRecords(g).map(r=>r.projectId))].map(id=>projects.find(p=>p.id===id)).filter(Boolean);
  const body=`<p class="group-delete-target">确定删除课题组「<strong>${safe(g.name)}</strong>」吗？</p><p class="group-delete-members">课题组共有 ${g.members.length} 位成员。</p>${affected.length?`<div class="confirm-warning"><strong>将收回通过本课题组授予的 ${affected.length} 个项目的协作权限：</strong><ul class="group-delete-projects">${affected.map(p=>`<li>${safe(p.name)}</li>`).join('')}</ul></div>`:'<div class="confirm-warning">本课题组尚未关联协作项目。</div>'}<p class="member-library-note">删除后，课题组及其项目授权关联将被移除；成员库、项目数据、分析记录，以及直接邀请或其他课题组授予的权限均保留。此操作无法撤销。</p>`;
  modalFrame('删除课题组','仅课题组创建者可以执行此操作。',body,'<button class="btn" data-close>取消</button><button class="btn danger" data-confirm-delete-group>确认删除</button>');
}
function confirmGroupDelete() {
  if(modal?.type!=='group-delete')return;
  const g=group(modal.groupId);if(!canDeleteGroup(g)){closeModal();return notify('只有课题组创建者可以删除该课题组');}
  const records=new Set(groupDeletionRecords(g)),projectIds=new Set([...records].map(r=>r.projectId));
  collabRecords=collabRecords.filter(r=>!records.has(r));
  groups=groups.filter(item=>item.id!==g.id);
  deletedGroupIds=[...new Set([...deletedGroupIds,g.id])];
  projectIds.forEach(id=>{const p=projects.find(item=>item.id===id);if(p)rebuildProjectMembers(p);});
  if(collaborationGroupPresetId===g.id)collaborationGroupPresetId=null;
  saveAll();closeModal();render();notify(`课题组「${g.name}」已删除`);
}
function groupMemberProjects(g,id) { return [...new Set(groupCollabRecords(g).filter(r=>(r.members||[]).some(m=>m.id===id)).map(r=>r.projectId))]; }
function openGroupMembers(id,{readOnly=false,add=false}={}) {
  const g=mySpaces().find(g=>g.id===id);if(!g)return notify('当前账号未加入该课题组');
  const editable=!readOnly&&canEditGroupRoles(g);
  modal={type:'group-members',groupId:g.id,pendingAdditions:[],pendingRemovals:[],roleDrafts:{},rosterFilter:editable&&add?'available':'added',rosterQuery:'',memberPage:1,readOnly:!editable};showModal();
}
function pagedMembers(items,query,currentPage=1) {
  const q=accountValue(query),filtered=items.filter(m=>accountSearchText(person(m.id)).includes(q)),pages=Math.max(1,Math.ceil(filtered.length/10));
  const page=Math.max(1,Math.min(pages,Number(currentPage)||1));
  return {total:items.length,matched:filtered.length,page,pages,items:filtered.slice((page-1)*10,page*10)};
}
function memberPageButtons(data,attribute,target='') {
  return data.pages>1?`<div class="member-pagination"><span>共 ${data.matched} 人 · 每页10人</span><div><button type="button" ${attribute}="${data.page-1}" ${target} ${data.page<=1?'disabled':''} aria-label="上一页成员">上一页</button><span>${data.page} / ${data.pages}</span><button type="button" ${attribute}="${data.page+1}" ${target} ${data.page>=data.pages?'disabled':''} aria-label="下一页成员">下一页</button></div></div>`:`<div class="member-pagination"><span>共 ${data.matched} 人</span></div>`;
}
function groupManagedRoster() {
  const g=group(modal.groupId);
  const staged=new Set(modal.pendingAdditions);
  const added=[...modal.pendingAdditions.map(id=>({id,role:'member'})),...g.members];
  const available=groupAddMemberCandidates(g).filter(u=>!staged.has(u.id));
  const isAvailable=!modal.readOnly&&modal.rosterFilter==='available';
  return {...pagedMembers(isAvailable?available:added,modal.rosterQuery,modal.memberPage),added:added.length,available:available.length,isAvailable};
}
function groupManagementRows(data) {
  if(!data.items.length){
    const message=accountValue(modal.rosterQuery)?'暂无匹配成员':data.isAvailable?'暂无可添加成员。可以先到侧栏「成员管理」添加。':'课题组暂无成员。';
    return `<div class="picker-empty">${message}</div>`;
  }
  if(data.isAvailable)return data.items.map(u=>`<div class="share-user-row group-member-available" data-available-member-row="${safe(u.id)}"><div class="share-user-meta">${memberIdentity(u)}</div><button type="button" class="btn quiet small text-primary" data-stage-group-member="${safe(u.id)}" aria-label="添加 ${safe(memberIdentifier(u))}">添加</button></div>`).join('');
  const g=group(modal.groupId);
  return data.items.map(m=>{
    const u=person(m.id),adding=modal.pendingAdditions.includes(m.id),removing=modal.pendingRemovals.includes(m.id);
    const projectCount=adding?0:groupMemberProjects(g,m.id).length;
    const note=adding?'待添加，保存后生效':removing?(projectCount?`待移除，保存后收回本组授予的 ${projectCount} 个项目权限`:'待移除，保存后生效'):`已协作 ${projectCount} 个项目`;
    const action=modal.readOnly?'':adding?`<button class="btn quiet small" data-undo-group-addition="${safe(m.id)}">撤销</button>`:canRemoveGroupMember(g,m.id)?removing?`<button class="btn quiet small" data-undo-group-member="${safe(m.id)}">撤销</button>`:`<button class="btn quiet small danger" data-remove-group-member="${safe(m.id)}">删除</button>`:'';
    const role=modal.readOnly?memberRoleLabel(m.role,groupRoleNames):`<select class="group-role-select" data-group-member-role="${safe(m.id)}" ${removing?'disabled':''} aria-label="设置${safe(u.account)}的课题组角色">${groupRoles.map(role=>`<option value="${role}" ${(modal.roleDrafts[m.id]||m.role)===role?'selected':''}>${groupRoleNames[role]}</option>`).join('')}</select>`;
    return `<div class="share-user-row ${adding?'pending-addition':removing?'pending-removal':''}" data-group-member-row="${safe(m.id)}"><div class="share-user-meta">${memberIdentity(u)}${modal.readOnly?'':`<span class="group-member-projects">${note}</span>`}</div>${role}${action}</div>`;
  }).join('');
}
function groupRosterFilters(data) {
  return [['added','已添加',data.added],['available','可添加',data.available]].map(([filter,label,count])=>`<button type="button" class="btn small" data-member-roster-filter="${filter}" aria-controls="managedRosterRows" aria-pressed="${modal.rosterFilter===filter}">${label}<span class="tab-count" data-roster-count="${filter}">${count}</span></button>`).join('');
}
function groupRosterStatus(data) {
  if(modal.readOnly)return `共 ${data.added} 人`;
  const {pendingAdditions,pendingRemovals}=modal;
  return [pendingAdditions.length?`${pendingAdditions.length} 人待添加`:'',pendingRemovals.length?`${pendingRemovals.length} 人待移除`:''].filter(Boolean).join(' · ');
}
function showGroupMembersModal() {
  const g=mySpaces().find(g=>g.id===modal.groupId);if(!g)return closeModal();
  modal.readOnly=modal.readOnly||!canEditGroupRoles(g);
  const data=groupManagedRoster();modal.memberPage=data.page;
  const note=modal.readOnly?'此处仅查看课题组成员及其角色。各项目的参与成员可在「查看项目」中查看。':'可从你的成员列表添加成员，也可调整角色或删除成员。点击「保存」后生效；加入课题组不会自动获得项目权限。';
  const filters=modal.readOnly?'':`<div class="member-roster-filters" role="group" aria-label="成员状态">${groupRosterFilters(data)}</div>`;
  modalFrame(modal.readOnly?'课题组成员名单':'课题组成员管理',safe(g.name),`<section class="share-recipients ${modal.readOnly?'member-list-readonly':''}" aria-label="课题组成员名单"><div class="share-list-heading"><h3>成员名单与角色</h3><span id="managedRosterStatus" role="status">${groupRosterStatus(data)}</span></div>${filters}<label class="collab-project-search member-roster-search">${icon('search')}<input id="groupRosterSearch" type="search" aria-label="搜索成员" placeholder="搜索用户名、手机号、邮箱或别称" value="${safe(modal.rosterQuery)}"></label><div class="share-user-list group-member-list" id="managedRosterRows">${groupManagementRows(data)}</div><div id="managedRosterPagination">${memberPageButtons(data,'data-managed-member-page')}</div></section><p class="member-library-note">${note}</p>`,modal.readOnly?'<button class="btn" data-close>关闭</button>':'<button class="btn" data-close>取消</button><button class="btn primary" data-save-group-members>保存</button>');
}
function drawManagedRoster() {
  const data=groupManagedRoster();modal.memberPage=data.page;
  document.getElementById('managedRosterRows').innerHTML=groupManagementRows(data);
  document.getElementById('managedRosterPagination').innerHTML=memberPageButtons(data,'data-managed-member-page');
  const status=document.getElementById('managedRosterStatus'),label=groupRosterStatus(data);
  if(status.textContent!==label)status.textContent=label;
  if(!modal.readOnly){
    for(const key of ['added','available']){
      modalRoot.querySelector(`[data-member-roster-filter="${key}"]`).setAttribute('aria-pressed',String(modal.rosterFilter===key));
      modalRoot.querySelector(`[data-roster-count="${key}"]`).textContent=data[key];
    }
  }
}
function stageGroupMember(id,undo=false) {
  if(modal?.type!=='group-members'||modal.readOnly||!canEditGroupRoles(group(modal.groupId)))return;
  if(undo){
    if(!modal.pendingAdditions.includes(id))return;
    modal.pendingAdditions=modal.pendingAdditions.filter(item=>item!==id);
    delete modal.roleDrafts[id];
  }else{
    if(modal.pendingAdditions.includes(id)||!groupAddMemberCandidates(group(modal.groupId)).some(u=>u.id===id))return;
    modal.pendingAdditions.push(id);
  }
  const roster=document.getElementById('managedRosterRows'),action=undo?'[data-undo-group-addition]':'[data-stage-group-member]';
  const index=[...roster.querySelectorAll(action)].indexOf(document.activeElement);
  drawManagedRoster();
  const actions=roster.querySelectorAll(action);
  (actions[Math.max(0,Math.min(index,actions.length-1))]||document.getElementById('groupRosterSearch'))?.focus();
}
function stageGroupMemberRemoval(id,undo=false) {
  if(modal?.type!=='group-members'||modal.readOnly)return;
  const g=group(modal.groupId);
  if(!canRemoveGroupMember(g,id)||!g.members.some(m=>m.id===id))return;
  if(undo)modal.pendingRemovals=modal.pendingRemovals.filter(memberId=>memberId!==id);
  else if(!modal.pendingRemovals.includes(id))modal.pendingRemovals.push(id);
  const roster=document.getElementById('managedRosterRows'),scroll=roster.scrollTop;
  drawManagedRoster();
  roster.scrollTop=scroll;
  const action=undo?'data-remove-group-member':'data-undo-group-member';
  roster.querySelector(`[${action}="${CSS.escape(id)}"]`)?.focus({preventScroll:true});
}
function saveGroupMembers() {
  if(modal?.type!=='group-members'||modal.readOnly)return;
  const g=group(modal.groupId);if(!canEditGroupRoles(g))return closeModal();
  const pending=modal.pendingRemovals;
  const candidates=new Set(groupAddMemberCandidates(g).map(u=>u.id));
  const additions=[...new Set(modal.pendingAdditions)];
  if(additions.some(id=>!candidates.has(id)))return notify('部分成员已不可添加，请重新打开成员管理后选择');
  if(pending.some(id=>!canRemoveGroupMember(g,id)))return notify('当前账号不能删除该成员');
  if(Object.values(modal.roleDrafts).some(role=>!groupRoles.includes(role)))return notify('角色无效，请重新选择');
  g.members.forEach(m=>{if(modal.roleDrafts[m.id])m.role=modal.roleDrafts[m.id];});
  const affected=new Set();
  pending.forEach(memberId=>{
    groupMemberProjects(g,memberId).forEach(id=>affected.add(id));
    g.members=g.members.filter(m=>m.id!==memberId);
    groupCollabRecords(g).forEach(r=>{r.members=(r.members||[]).filter(m=>m.id!==memberId);});
  });
  additions.forEach(id=>g.members.push({id,role:modal.roleDrafts[id]||'member'}));
  affected.forEach(id=>{const p=projects.find(p=>p.id===id);if(p)rebuildProjectMembers(p);});
  saveAll();closeModal();render();notify('成员管理已保存');
}
function openGroupRoles(id) { return openGroupMembers(id); }
function showGroupRolesModal() {
  const g=group(modal.groupId);if(!canEditGroupRoles(g))return closeModal();
  const rows=g.members.map((m,i)=>{const u=person(m.id);
    return `<div class="share-user-row group-role-row"><div class="share-user-meta">${memberIdentity(u)}</div><select class="group-role-select" data-group-role-edit="${safe(m.id)}" aria-label="设置${safe(u.name)}的课题组角色">${groupRoles.map(role=>`<option value="${role}" ${m.role===role?'selected':''}>${groupRoleNames[role]}</option>`).join('')}</select></div>`;
  }).join('')||`<div class="share-empty">${icon('people')}<span>课题组暂无成员</span></div>`;
  modalFrame('修改课题组成员角色',`「${safe(g.name)}」共 ${g.members.length} 位成员`,`<section class="share-recipients" aria-label="课题组成员角色"><div class="share-list-heading"><h3>成员角色</h3><span>仅可调整成员角色</span></div><div class="share-user-list group-role-list">${rows}</div></section><p class="member-library-note">受邀管理者可添加成员和调整成员角色，不能移除成员或删除课题组。保存仅更新课题组角色，所有项目角色保持不变。</p>`,'<button class="btn" data-close>取消</button><button class="btn primary" data-save-group-roles>保存</button>',true);
}
function saveGroupRoles() {
  if(!canManageGroups()||modal?.type!=='group-roles')return closeModal();
  const g=group(modal.groupId);if(!canEditGroupRoles(g))return closeModal();
  let changed=0;
  modalRoot.querySelectorAll('[data-group-role-edit]').forEach(select=>{
    const m=g.members.find(x=>x.id===select.dataset.groupRoleEdit);
    if(m&&groupRoles.includes(select.value)&&m.role!==select.value){m.role=select.value;changed++;}
  });
  if(!changed){closeModal();render();return notify('课题组角色没有变化');}
  saveAll();modal=null;closeModal();render();notify(`已更新 ${changed} 位成员的课题组角色`);
}
function openDirectoryAdd(parent=null) { if(!canManageGroups())return notify('当前角色不能添加成员');modal={type:'directory-add',lookupKey:'account',lookupValue:'',remark:'',error:'',parent,parentFocus:'#groupMemberSearch'};showModal(); }

const memberFieldIds={account:'memberAccount',phone:'memberPhone',email:'memberEmail'};
const memberFieldLabels={account:'用户名',phone:'手机号',email:'邮箱'};
function memberLookupValue(user,key) { return key==='email'&&!user.emailBound?'':accountValue(user[key]); }
function resolveMemberIdentifier(value,key) {
  const query=accountValue(value);
  if(!query)return {user:null,status:'empty'};
  const matches=platformAccounts.filter(user=>memberLookupValue(user,key)===query);
  return matches.length===1?{user:matches[0],status:'matched'}:{user:null,status:matches.length?'ambiguous':'unmatched'};
}
function showMemberAccountLookup(title) {
  modal.lookupKey=modal.lookupKey||'account';modal.memberFields=modal.memberFields||{account:'',phone:'',email:''};
  const key=modal.lookupKey,id=memberFieldIds[key];modal.lookupOpen=false;
  modalFrame(title,'按任一账号信息查找，匹配后自动展示已有信息。',`<form id="memberAddForm" novalidate><label class="field"><span class="field-label">查找方式</span><select id="memberLookupType">${Object.entries(memberFieldLabels).map(([k,label])=>`<option value="${k}" ${key===k?'selected':''}>${label}</option>`).join('')}</select></label><label class="field" id="${id}Field"><span class="field-label">${memberFieldLabels[key]}</span><span class="member-lookup-control"><input id="${id}" data-member-field="${key}" required aria-required="true" value="${safe(modal.memberFields[key])}" placeholder="输入${memberFieldLabels[key]}搜索已有账号" autocomplete="off" aria-controls="memberLookupOptions" aria-expanded="false"><button type="button" data-toggle-member-lookup aria-label="展开成员选项">⌄</button></span><span id="${id}Error" class="field-error">请填写${memberFieldLabels[key]}</span></label><div id="memberLookupOptions" class="member-lookup-options" hidden></div><div id="matchedMemberDetails" aria-live="polite"></div>${memberRemarkField()}<div id="accountLookupError" class="inline-error" role="alert" ${modal.error?'':'hidden'}>${safe(modal.error||'')}</div></form>`,'<button class="btn" data-close>取消</button><button class="btn primary" type="submit" form="memberAddForm">添加成员</button>');
  const input=document.getElementById(id);updateMemberLookup(input);input?.focus();
}

function drawMemberLookupOptions() {
  const box=document.getElementById('memberLookupOptions');if(!box)return;
  const key=modal.lookupKey,q=accountValue(modal.memberFields[key]);
  const users=platformAccounts.filter(u=>!isSupportPerson(u)&&!isDirectoryOwner(u.id)&&memberLookupValue(u,key)&&(!q||accountSearchText(u).includes(q))&&(isRepeatableDemoAccount(u)||!directory.some(d=>d.id===u.id))).slice(0,6);
  box.hidden=!modal.lookupOpen;document.getElementById(memberFieldIds[key])?.setAttribute('aria-expanded',String(modal.lookupOpen));
  box.innerHTML=users.map(u=>`<button type="button" class="member-lookup-option" data-pick-member-lookup="${safe(u.id)}"><strong>${safe(u.account)}</strong><span>${safe([u.phone,u.emailBound?u.email:''].filter(Boolean).join(' / '))}</span></button>`).join('')||'<div class="picker-empty">暂无匹配的可添加成员</div>';
}
function clearMemberFieldError(input) { input?.closest('.field')?.classList.remove('invalid');input?.setAttribute('aria-invalid','false');modal.error='';const error=document.getElementById('accountLookupError');if(error)error.hidden=true; }
function memberFieldError(key,message) {
  const input=document.getElementById(memberFieldIds[key]);input?.closest('.field')?.classList.add('invalid');input?.setAttribute('aria-invalid','true');const error=document.getElementById(memberFieldIds[key]+'Error');if(error)error.textContent=message;
}
function lookupError(message,key=modal.lookupKey||'account') { modal.error=message;const el=document.getElementById('accountLookupError');if(el){el.textContent=message;el.hidden=false;}memberFieldError(key,message); }
function updateMemberLookup(input) {
  const key=input.dataset.memberField;modal.memberFields[key]=input.value;clearMemberFieldError(input);
  const result=resolveMemberIdentifier(input.value,key),details=document.getElementById('matchedMemberDetails');
  if(details)details.innerHTML=result.user?`<dl class="matched-member-details"><div><dt>用户名</dt><dd>${safe(result.user.account||'—')}</dd></div><div><dt>手机号</dt><dd>${safe(result.user.phone||'—')}</dd></div><div><dt>邮箱</dt><dd>${safe(result.user.email||'—')}</dd></div></dl>`:'';
  for(const other of Object.keys(memberFieldIds))if(other!==key)modal.memberFields[other]=result.user?memberLookupValue(result.user,other):'';
  drawMemberLookupOptions();
}

function validateMemberDetails() {
  const key=modal.lookupKey,value=document.getElementById(memberFieldIds[key])?.value.trim()||'';
  modal.memberFields[key]=value;
  let valid=true;
  if(!value){memberFieldError(key,'请填写'+memberFieldLabels[key]);valid=false;}
  if(key==='phone'&&value&&!/^\+?\d{6,15}$/.test(value)){memberFieldError(key,'请输入有效的手机号');valid=false;}
  if(key==='email'&&value&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)){memberFieldError(key,'请输入有效的邮箱');valid=false;}
  const remarkValid=validateMemberRemark();
  if(!valid||!remarkValid){modalRoot.querySelector('.field.invalid input')?.focus();return null;}
  const result=resolveMemberIdentifier(value,key);
  if(!result.user){lookupError(result.status==='ambiguous'?accountCopy.ambiguous:`未找到该${memberFieldLabels[key]}，请填写已有账号的完整信息。`,key);return null;}
  return result.user;
}


function memberRemarkField() {
  return `<label class="field member-remark-field" id="memberRemarkField"><span class="field-label">成员别称(选填)</span><input id="memberRemark" aria-required="false" value="${safe(modal.remark||'')}" maxlength="20" placeholder="请输入20个字符以内的成员别称" aria-describedby="memberRemarkHint"><span id="memberRemarkHint" class="member-contact-hint">最多20个字符</span><span class="field-error">成员别称不能超过20个字符。</span></label>`;
}
function validateMemberRemark() {
  const input=document.getElementById('memberRemark');
  modal.remark=(input?.value||'').trim();
  if([...modal.remark].length>20){
    document.getElementById('memberRemarkField')?.classList.add('invalid');input?.setAttribute('aria-invalid','true');input?.focus();return false;
  }
  return true;
}
function memberDirectoryForViewer() { return identity==='manager'?directory.filter(u=>managerMemberIds.includes(u.id)):directory; }
function canEditMemberAlias(id) { return isProjectManagementView()&&memberDirectoryForViewer().some(u=>u.id===id&&!isSupportPerson(u)&&!isDirectoryOwner(u.id)); }
function updateMemberAlias(id,remark) {
  for(const collection of [directory,platformAccounts,demoMemberInstances])for(const u of collection)if(u.id===id){u.remark=remark;u.memberAliasDefined=true;}
}
function memberAliasCell(user) {
  const editable=canEditMemberAlias(user.id),value=memberRemark(user);
  if(aliasEditId===user.id)return `<div class="alias-inline-editor"><input data-alias-input="${safe(user.id)}" maxlength="20" value="${safe(value)}" aria-label="修改成员别称"><button class="btn quiet small text-primary" data-save-alias="${safe(user.id)}">保存</button><button class="btn quiet small" data-cancel-alias>取消</button></div>`;
  return `<div class="alias-inline-display"><span>${safe(value||'—')}</span>${editable?`<button class="btn quiet small text-primary" data-edit-member-alias="${safe(user.id)}">编辑</button>`:''}</div>`;
}
function openMemberAliasEdit(id) {
  if(!canEditMemberAlias(id))return;
  aliasEditId=id;render();main.querySelector('[data-alias-input]')?.focus();
}
function saveInlineAlias(id) {
  if(!canEditMemberAlias(id))return;
  const value=main.querySelector('[data-alias-input]')?.value.trim()||'';
  if([...value].length>20)return notify('成员别称不能超过20个字符');
  updateMemberAlias(id,value);aliasEditId=null;saveAll();render();notify('成员别称已更新');
}

function showMemberAliasEditModal() {
  if(!canEditMemberAlias(modal.id))return closeModal();
  modalFrame('修改成员别称','保存后，各页面同步显示新的成员别称。',`<form id="memberAliasForm" novalidate><div class="member-alias-account"><span>账号</span><strong>${safe(memberIdentifier(person(modal.id)))}</strong></div>${memberRemarkField()}</form>`,'<button class="btn" data-close>取消</button><button class="btn primary" type="submit" form="memberAliasForm">保存</button>');
}
function saveMemberAlias() {
  if(modal?.type!=='member-alias-edit'||!canEditMemberAlias(modal.id))return closeModal();
  if(!validateMemberRemark())return;
  updateMemberAlias(modal.id,modal.remark);saveAll();closeModal();render();notify('成员别称已更新');
}
function managerAddCandidates() { return directory.filter(u=>!isSupportPerson(u)&&!isDirectoryOwner(u.id)&&u.id!==currentUserId()&&!managerMemberIds.includes(u.id)); }
function showManagerMemberAddModal() {
  const candidates=managerAddCandidates();
  modalFrame('添加成员','只能从项目拥有者成员列表中选择。',`<form id="managerMemberAddForm" novalidate><label class="field"><span class="field-label">选择成员</span><select id="managerMemberSelect" required aria-required="true"><option value="">请选择项目拥有者列表中的成员</option>${candidates.map(u=>`<option value="${safe(u.id)}">${safe(memberIdentifier(u))}${memberRemark(u)?' · '+safe(memberRemark(u)):''}</option>`).join('')}</select><span class="field-error">请选择项目拥有者列表中的成员</span></label>${candidates.length?'':'<p class="member-library-note">暂无可添加成员，请项目拥有者先在成员列表中添加。</p>'}</form>`,'<button class="btn" data-close>取消</button><button class="btn primary" type="submit" form="managerMemberAddForm">添加成员</button>');
}
function confirmManagerMemberAdd() {
  if(identity!=='manager'||modal?.type!=='directory-add')return;
  const id=document.getElementById('managerMemberSelect')?.value;
  const user=managerAddCandidates().find(u=>u.id===id);
  if(!user){document.getElementById('managerMemberSelect')?.closest('.field').classList.add('invalid');return;}
  managerMemberIds.push(id);const parent=modal.parent;saveAll();
  if(parent?.type==='group-create'){if(!parent.members.some(m=>m.id===id))parent.members.push({id,role:'member'});modal=parent;showGroupCreateModal();return notify('成员已添加并选入当前课题组');}
  search='';closeModal();render();notify('成员已添加');
}
function showDirectoryAddModal() { return identity==='manager'?showManagerMemberAddModal():showMemberAccountLookup('添加成员'); }
function confirmDirectoryAdd(){
  if(!canManageGroups()||modal?.type!=='directory-add'||!modal.user)return;
  if(identity==='manager')return notify('请选择项目拥有者成员列表中的成员');
  if(!validateMemberRemark())return;
  const parent=modal.parent;
  if(!isRepeatableDemoAccount(modal.user)&&directory.some(d=>visibleAccountKeys.some(k=>usableAccountValue(d,k)&&usableAccountValue(d,k)===usableAccountValue(modal.user,k)))){return lookupError('该成员已在成员库中');}
  const role=selectedMemberRole(modal.user),u={...memberForAddition(modal.user,role),remark:modal.remark,memberAliasDefined:true,memberLookupKey:modal.lookupKey};
  directory.push({...u});updateMemberAlias(u.id,u.remark);saveAll();
  if(parent?.type==='group-create'){
    if(!parent.members.some(m=>m.id===u.id))parent.members.push({id:u.id,role});
    parent.memberError='';modal=parent;showGroupCreateModal();return notify('成员已添加，并自动选入当前课题组');
  }
  search='';closeModal();render();notify('成员已添加，可在课题组中选用');
}
function directoryAssociations(id) {
  const relatedGroups=groups.filter(g=>g.members.some(m=>m.id===id));
  const relatedRecords=collabRecords.filter(r=>(r.members||[]).some(m=>m.id===id));
  const collaborationProjectIds=[...new Set([...relatedRecords.map(r=>r.projectId),...projects.filter(p=>p.directCollabMembers.some(m=>m.id===id)||(p.managerUserIds||[]).includes(id)).map(p=>p.id)])];
  const relatedProjects=projects.filter(p=>collaborationProjectIds.includes(p.id));
  const relatedShares=projects.filter(p=>p.shareUserIds.includes(id));
  // 成员库移除会级联解除课题组、协作授权与项目分享关系，这里只汇总受影响的范围。
  return {groups:relatedGroups,projects:relatedProjects,records:relatedRecords,shares:relatedShares};
}
function directoryRemovalScope(id) {
  const refs=directoryAssociations(id);
  const editableGroups=refs.groups.filter(canEditGroupMembers);
  const editableRecords=refs.records.filter(r=>{const g=groups.find(g=>r.groupId?g.id===r.groupId:g.name===r.groupName);return g?canEditGroupMembers(g):canManageProject(projects.find(p=>p.id===r.projectId));});
  const affectedIds=new Set(editableRecords.map(r=>r.projectId));
  projects.filter(canManageProject).forEach(p=>{if(p.directCollabMembers.some(m=>m.id===id)||(p.managerUserIds||[]).includes(id))affectedIds.add(p.id);});
  return {groups:editableGroups,projects:projects.filter(p=>affectedIds.has(p.id)),records:editableRecords,shares:refs.shares.filter(canManageProjectShare),preservedGroups:refs.groups.filter(g=>!canEditGroupMembers(g))};
}
function openDirectoryRemove(id) {
  if(!canManage())return notify('当前角色不能移除成员');
  if(!directory.some(u=>u.id===id))return;
  if(!canRemoveDirectoryPerson(id))return notify('该成员是项目所有者，不可从成员库移除');
  if(isDirectoryOwner(id))return notify('项目所有者不可从成员库移除');
  modal={type:'directory-remove',id};showDirectoryRemoveModal();
}
function showDirectoryRemoveModal() {
  const u=directory.find(u=>u.id===modal.id);if(!u)return closeModal();
  const refs=directoryRemovalScope(u.id),protectedOwner=isDirectoryOwner(u.id);
  const section=(title,items)=>items.length?`<section class="directory-association-section"><h3>${title}<span>${items.length}</span></h3><ul>${items.map(item=>`<li>${item}</li>`).join('')}</ul></section>`:'';
  const associations=section('所属课题组',refs.groups.map(g=>safe(g.name)))+section('协作授权',refs.records.map(r=>`<strong>${safe(projects.find(p=>p.id===r.projectId)?.name||r.projectName||'协作项目')}</strong><small>${safe(r.groupName)} · 项目成员</small>`))+section('项目分享',refs.shares.map(p=>`<strong>${safe(p.name)}</strong><small>共享用户 · ${safe(p.code)}</small>`));
  const links=[refs.groups.length?`${refs.groups.length} 个课题组`:'',refs.projects.length?`${refs.projects.length} 个协作项目`:'',refs.shares.length?`${refs.shares.length} 个项目分享`:''].filter(Boolean).join('、');
  const body=`<div class="directory-remove-person"><div>${memberIdentity(u)}</div></div>${refs.preservedGroups.length?'<p class="member-library-note">此成员在受邀课题组中的成员关系及相应授权保留，管理者可向这些课题组添加成员、修改成员角色。</p>':''}${protectedOwner?`<div class="directory-remove-warning">${icon('info')}<p>该成员是项目所有者，不可从成员库移除。</p></div>`:links?`<div class="directory-remove-warning">${icon('info')}<p>确认后，TA 将从成员库移除，并同步退出 ${links}；课题组的其他成员、项目本身与分析结果均不受影响。</p></div><div class="directory-associations">${associations}</div>`:'<p class="directory-remove-description">该成员未加入课题组，也未参与协作项目或项目分享，确认后仅从成员列表移除。</p>'}<p class="member-library-note">仅移出你的成员库，不会删除对方的云平台账号；以后仍可通过${accountEntryLabel}重新添加。</p>`;
  modalFrame('移除成员','请确认移除范围与同步退出的协作关系。',body,`<button class="btn" data-close>取消</button><button class="btn danger" data-confirm-directory-remove ${protectedOwner?'disabled':''}>确认移除</button>`);
  modalRoot.querySelector('.modal').classList.add('directory-remove-modal');
}
function confirmDirectoryRemove() {
  if(!canManage()||modal?.type!=='directory-remove')return;
  const u=directory.find(u=>u.id===modal.id);if(!u)return closeModal();
  if(!canRemoveDirectoryPerson(u.id)){closeModal();return notify('当前账号不能移除此成员');}
  // 成员库移除后，TA 在各课题组、协作项目与项目分享中的关系一并解除。
  const refs=directoryRemovalScope(u.id),projectIds=new Set(refs.projects.map(p=>p.id)),recordSet=new Set(refs.records),shareIds=new Set(refs.shares.map(p=>p.id));
  refs.groups.forEach(g=>{g.members=g.members.filter(m=>m.id!==u.id);});
  collabRecords=collabRecords.filter(r=>{if(!recordSet.has(r))return true;r.members=(r.members||[]).filter(m=>m.id!==u.id);return (r.members||[]).some(m=>m.role!=='owner');});
  projects.forEach(p=>{if(projectIds.has(p.id)){p.managerUserIds=(p.managerUserIds||[]).filter(id=>id!==u.id);p.directCollabMembers=(p.directCollabMembers||[]).filter(m=>m.id!==u.id);}if(shareIds.has(p.id))p.shareUserIds=p.shareUserIds.filter(id=>id!==u.id);});
  projectIds.forEach(pid=>{const p=projects.find(x=>x.id===pid);if(p)rebuildProjectMembers(p);});
  const storedMember=(isDemoMemberInstance(u)?demoMemberInstances:platformAccounts).find(account=>account.id===u.id);if(storedMember)storedMember.remark=memberRemark(u);
  if(!isDemoMemberInstance(u)&&!platformAccounts.some(account=>account.id===u.id))platformAccounts.push({...u});
  managerMemberIds=managerMemberIds.filter(id=>id!==u.id);if(identity!=='manager')directory=directory.filter(d=>d.id!==u.id);saveAll();closeModal();render();
  notify(refs.groups.length||projectIds.size?`已移除 ${u.name}，同步退出 ${refs.groups.length} 个课题组与 ${projectIds.size} 个协作项目`:`已移除 ${u.name}，云平台账号仍保留`);
}
function collaborationGroups() { return mySpaces().filter(canEditGroupRoles); }
function openCollab(groupId=null, projectIds=[], recordId=null, editProject=false, lockedGroup=false) {
  if(isProjectSupportViewer())return notify('技术支持不能修改项目协作');
  if(projectIds.some(id=>!projectAccessRole(projects.find(p=>p.id===id))))return notify('当前账号无权查看所选项目');
  const allowed=collaborationGroups();
  if(!allowed.length)return notify('请先创建课题组并添加成员，或由课题组创建者授权为课题组管理员');
  if(groupId&&!allowed.some(g=>g.id===groupId))return notify('仅课题组创建者或课题组管理员可管理项目授权');
  const record=recordId?collabRecords.find(r=>r.id===recordId):null;
  const selectedGroup=record?.groupId||groupId;
  if(!selectedGroup)return notify('请从课题组的项目授权入口管理协作');
  modal={type:'collab',groupId:selectedGroup,selectedGroupIds:[selectedGroup],selectedProjectIds:[...new Set(projectIds)],projectDrafts:{},selectedMemberIds:[],roleOverrides:{},memberOverrides:{},recordId,editProject,lockedGroup:true,projectQuery:''};
  refreshCollabSelection();showModal();
}
function openCancelCollab(id) {
  if(!collaborationFeatures.cancel)return notify('取消协作功能暂未开放');
  const p=projects.find(p=>p.id===id);if(!canManageProject(p)||!p.collab)return notify('仅已协作且有管理权限的项目可取消协作');
  const records=projectRecords(p),members=p.members.filter(m=>m.role!=='owner');
  const groupCount=new Set(records.map(r=>r.groupId||r.groupName).filter(Boolean)).size;
  const roster=`<section class="cancel-collab-roster" aria-labelledby="cancelCollabRosterTitle"><div class="cancel-collab-roster-heading"><h3 id="cancelCollabRosterTitle">将取消协作的人员</h3><span>共 <b data-cancel-collab-count>${members.length}</b> 人 · 已去重</span></div><p class="cancel-collab-roster-hint">以下人员将失去本项目的协作权限，项目所有者不受影响。</p><div class="cancel-collab-table-scroll" tabindex="0" role="region" aria-label="将取消协作的人员名单"><table class="cancel-collab-table"><thead><tr><th scope="col">姓名</th><th scope="col">用户名</th><th scope="col">项目角色</th><th scope="col">协作来源</th></tr></thead><tbody>${members.map((member,index)=>{
    const u=person(member.id);
    const sources=[...new Set(records.filter(r=>(r.members||[]).some(m=>m.id===member.id)).map(r=>group(r.groupId)?.name||r.groupName||'未命名课题组'))];
    if(p.directCollabMembers.some(m=>m.id===member.id))sources.push('直接邀请');
    return `<tr data-cancel-collab-member="${safe(member.id)}"><td><div class="cancel-collab-person"><strong>${safe(u.name)}</strong></div></td><td class="cancel-collab-account">${safe(u.account||'—')}${safe(demoMemberLabel(u))}</td><td><span class="role-pill ${safe(member.role)}">${icon(roleIcons[member.role]||'person')}${safe(roleNames[member.role]||member.role)}</span></td><td><div class="cancel-collab-sources">${(sources.length?sources:['项目协作']).map(source=>`<span>${safe(source)}</span>`).join('')}</div></td></tr>`;
  }).join('')||'<tr><td colspan="4" class="cancel-collab-empty">当前没有需要解除权限的项目成员。</td></tr>'}</tbody></table></div></section>`;
  modal={type:'collab-cancel',projectId:id};
  modalFrame('取消项目协作','请核对受影响的人员名单，确认后解除本项目的全部协作授权。',`<div class="share-project-card"><span class="share-project-icon">${icon('folder')}</span><div><strong>${safe(p.name)}</strong><small>${safe(p.ticket)} · ${safe(p.code)}</small></div></div>${roster}<div class="share-cancel-warning">${icon('info')}<div><strong>将解除 ${groupCount} 个课题组的项目协作与 ${members.length} 位成员的协作权限。</strong><p>项目分享、其他项目、课题组和成员库均保留。仍被分享的用户可继续查看共享结果；取消后可重新发起协作。</p></div></div>`,'<button class="btn" data-close>暂不取消</button><button class="btn danger" data-confirm-collab-cancel>确认取消协作</button>');
  modalRoot.querySelector('.modal').classList.add('cancel-collab-modal');
}
function cancelCollab() {
  if(!collaborationFeatures.cancel)return;
  const p=projects.find(p=>p.id===modal?.projectId);if(modal?.type!=='collab-cancel'||!canManageProject(p)||!p.collab)return;
  collabRecords=collabRecords.filter(r=>r.projectId!==p.id);p.directCollabMembers=[];p.hasCollaborated=true;p.collabCancelledAt=new Date().toISOString();rebuildProjectMembers(p);saveAll();closeModal();render();notify('项目协作已取消，项目分享仍保留');
}

function openShare(projectId) {
  if(!canManage())return notify('当前角色不能管理项目分享');
  const p=projects.find(x=>x.id===projectId);if(!p||!canManageProjectShare(p))return notify('支持人员不能管理项目分享');
  modal={type:'share',projectId,selectedUserIds:[...p.shareUserIds],account:'',error:''};showShareModal();
}
function shareProjectCard(p) {
  return `<div class="share-project-card"><span class="share-project-icon">${icon('folder')}</span><div><strong>${safe(p.name.replace(/^测试示例-/,''))}</strong><small>${safe(p.code)}</small></div><span class="share-scope">原始分析结果</span></div>`;
}
function showShareModal() {
  const p=projects.find(x=>x.id===modal.projectId);if(!p)return closeModal();
  const ownerId=p.members.find(m=>m.role==='owner')?.id;
  const body=`${shareProjectCard(p)}
    <div class="share-info">${icon('info')}<span>仅分享原始分析结果，不授予项目协作或成员管理权限。</span></div>
    <form id="shareForm" novalidate><div class="share-label-row"><label class="field-label" for="shareAccount"><span class="required-mark">*</span>共享用户</label><span class="share-limit">已选 <b>${modal.selectedUserIds.length}</b> / 5 人</span></div>
    <div class="share-account-control ${modal.error?'invalid':''}"><span>${icon('person')}</span><input id="shareAccount" type="text" maxlength="100" list="shareAccountOptions" autocomplete="off" placeholder="输入${accountEntryLabel}" value="${safe(modal.account)}" aria-describedby="shareAccountHint shareAccountError" aria-invalid="${!!modal.error}"><button type="submit" class="btn primary" data-add-share-user>${icon('plus')}添加</button></div>
    <datalist id="shareAccountOptions">${platformAccounts.filter(u=>u.id!==ownerId&&!modal.selectedUserIds.includes(u.id)).flatMap(u=>visibleAccountKeys.filter(key=>usableAccountValue(u,key)).map(key=>`<option value="${safe(u[key])}">${safe(u.name)} · ${key==='phone'?'手机号':key==='email'?'邮箱':'用户名'}</option>`)).join('')}</datalist>
    <div id="shareAccountLookup" aria-live="polite"></div><p id="shareAccountError" class="share-error" role="alert" ${modal.error?'':'hidden'}>${safe(modal.error)}</p><p id="shareAccountHint" class="share-input-hint">${accountEntryLabel}可匹配同一账户；最多分享给 5 位用户，保存后才生效。</p></form>
    ${p.shared&&!p.shareUserIds.length?'<div class="share-legacy-note">旧版分享记录未保存接收用户。可重新添加用户并保存，或取消全部分享。</div>':''}
    <section class="share-recipients" aria-label="共享用户名单"><div class="share-list-heading"><h3>共享用户名单</h3><span>仅查看原始结果</span></div><div class="share-user-list">${modal.selectedUserIds.map((id,i)=>`<div class="share-user-row" data-share-user-row="${safe(id)}"><div class="share-user-meta">${memberIdentity(person(id))}</div><span class="share-user-status ${p.shareUserIds.includes(id)?'':'pending'}">${p.shareUserIds.includes(id)?'已分享':'待分享'}</span><button type="button" class="btn quiet small danger" data-remove-share-user="${safe(id)}" aria-label="移除共享用户${safe(person(id).name)}">移除</button></div>`).join('')||`<div class="share-empty">${icon('people')}<span>还没有添加共享用户</span><small>输入对方${accountEntryLabel}，即可添加</small></div>`}</div></section>
    <div class="share-access-path"><span>对方查看路径</span><p>项目列表 <i>›</i> ${safe(p.type)} <i>›</i> 共享项目</p></div>`;
  modalFrame('项目分享','指定共享用户，让分析成果安全、清晰地传递。',body,`${p.shared?'<button class="btn quiet danger share-cancel-all" data-open-share-cancel>取消全部分享</button>':''}<button class="btn" data-close>取消</button><button class="btn primary" data-save-share>${p.shared?'保存分享设置':'确认分享'}</button>`);
  modalRoot.querySelector('.modal').classList.add('share-modal');drawShareAccountLookup();
}
function drawShareAccountLookup() {
  const slot=document.getElementById('shareAccountLookup');if(!slot)return;
  const result=resolvePlatformAccount(modal.account),u=result.user;
  slot.innerHTML=u?`<div class="share-account-match">${icon('check')}<span>已匹配：<b>${safe(u.name)}</b> · 用户名 ${safe(u.account)}${safe(demoMemberLabel(u))}<small>${safe(accountContact(u,contactKeyFor(modal.account)).label)} ${safe(accountContact(u,contactKeyFor(modal.account)).value)}</small></span></div>`:modal.account&&result.status==='ambiguous'?'<p class="share-error">账号信息存在重复关联，无法唯一匹配。</p>':'';
}
function shareError(message) {
  modal.error=message;showShareModal();document.getElementById('shareAccount')?.focus();return false;
}
function addShareUser() {
  if(!canManage()||!canManageProjectShare(projects.find(x=>x.id===modal?.projectId))||modal?.type!=='share')return false;
  modal.account=(document.getElementById('shareAccount')?.value||modal.account).trim();
  if(!modal.account)return shareError(`请输入要分享的${accountEntryLabel}`);
  const p=projects.find(x=>x.id===modal.projectId);
  const result=resolvePlatformAccount(modal.account),user=result.user;
  if(!user)return shareError(result.status==='ambiguous'?'账号信息存在重复关联，无法唯一匹配，请核对后重试。':`未找到该云平台账户，请核对完整${accountEntryLabel}`);
  if(p.members.some(m=>m.role==='owner'&&m.id===user.id))return shareError('无需将项目分享给项目所有者');
  if(modal.selectedUserIds.includes(user.id))return shareError('该用户已在共享名单中，请勿重复添加');
  if(modal.selectedUserIds.length>=5)return shareError('每个项目最多分享给 5 位用户，请先移除一位用户');
  modal.selectedUserIds.push(user.id);modal.account='';modal.error='';showShareModal();return true;
}
function saveShare() {
  if(!canManage()||!canManageProjectShare(projects.find(x=>x.id===modal?.projectId))||modal?.type!=='share')return;
  if(modal.account.trim()&&!addShareUser())return;
  const p=projects.find(x=>x.id===modal.projectId);if(!p)return;
  if(!modal.selectedUserIds.length){if(p.shared)return openCancelShare(p.id,modal);return shareError('请至少添加一位共享用户');}
  if(modal.selectedUserIds.length>5)return shareError('每个项目最多分享给 5 位用户');
  modal.selectedUserIds.forEach(id=>ensureDirectoryPerson(id));
  p.shareUserIds=[...modal.selectedUserIds];p.exitedUserIds=(p.exitedUserIds||[]).filter(id=>!p.shareUserIds.includes(id));p.shared=true;p.shareInitiatedBy=currentUserId();saveAll();closeModal();render();notify('分享设置已保存，共享项目列表已更新');
}
function openCancelShare(projectId, previous=null) {
  if(!canManage()||!canManageProjectShare(projects.find(x=>x.id===projectId)))return;
  const p=projects.find(x=>x.id===projectId);if(!p?.shared)return;
  modal={type:'share-cancel',projectId,previous};showCancelShareModal();
}
function showCancelShareModal() {
  const p=projects.find(x=>x.id===modal.projectId);if(!p)return closeModal();
  modalFrame('取消项目分享','请确认是否收回本项目的全部分享权限。',`${shareProjectCard(p)}<div class="share-cancel-warning">${icon('info')}<div><strong>取消后，接收用户将无法再从“共享项目”查看该项目。</strong><p>仅取消分享，不删除项目，也不影响已有协作关系和课题组成员。</p></div></div>${p.shareUserIds.length?`<div class="share-cancel-users"><span>将取消以下 ${p.shareUserIds.length} 位用户的分享</span><div>${p.shareUserIds.map(id=>`<span class="group-chip">${safe(person(id).name)}</span>`).join('')}</div></div>`:''}`,'<button class="btn" data-keep-share>暂不取消</button><button class="btn danger" data-confirm-share-cancel>确认取消分享</button>');
  modalRoot.querySelector('.modal').classList.add('share-modal');
}
function cancelShare() {
  if(!canManage()||!canManageProjectShare(projects.find(x=>x.id===modal?.projectId))||modal?.type!=='share-cancel')return;
  const p=projects.find(x=>x.id===modal.projectId);if(!p)return;
  p.shareUserIds=[];p.shared=false;saveAll();closeModal();render();notify('已取消项目分享，不影响项目协作');
}
function openCreateFolder() {
  if(!canManage())return;
  modal={type:'folder-create',projectId:project().id,parentId:filePath.at(-1)||null,name:'',error:''};showFolderModal();
}
function showFolderModal() {
  modalFrame('新建文件夹','在当前项目目录中新建文件夹。',`<form id="folderForm" novalidate><label class="field ${modal.error?'invalid':''}"><span class="field-label">文件夹名称</span><input id="folderName" type="text" maxlength="50" placeholder="请输入文件夹名称" value="${safe(modal.name)}"><span class="field-error">${safe(modal.error)}</span></label></form>`,'<button class="btn" data-close>取消</button><button class="btn primary" data-confirm-folder>创建文件夹</button>');
}
function confirmFolder() {
  if(!canManage()||modal?.type!=='folder-create')return;
  const p=projects.find(p=>p.id===modal.projectId);if(!p)return;
  modal.name=document.getElementById('folderName').value.trim();
  if(!modal.name){modal.error='请输入文件夹名称';return showFolderModal();}
  if(/[\\/]/.test(modal.name)){modal.error='文件夹名称不能包含斜杠';return showFolderModal();}
  if(p.files.some(f=>f.parentId===modal.parentId&&f.name===modal.name)){modal.error='当前目录已存在同名文件夹';return showFolderModal();}
  p.files.push({id:'folder-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name:modal.name,parentId:modal.parentId,createdAt:new Date().toLocaleString('zh-CN',{hour12:false}),creator:person(currentUserId()).name});
  saveAll();closeModal();render();notify('文件夹已创建');
}
function openFileRemoval(ids) {
  if(!canManage())return;
  const files=currentProjectFiles().filter(f=>ids.includes(f.id));if(!files.length)return;
  modal={type:'file-remove',projectId:project().id,ids:files.map(f=>f.id)};
  modalFrame('删除文件夹','请确认要删除的示例内容。',`<div class="confirm-warning">将删除 ${files.length} 个文件夹及其子目录。此操作仅影响当前浏览器内的示例数据。</div><p class="file-removal-names">${files.map(f=>safe(f.name)).join('、')}</p>`,'<button class="btn" data-close>取消</button><button class="btn danger" data-confirm-file-remove>确认删除</button>');
}
function removeProjectFiles() {
  if(!canManage()||modal?.type!=='file-remove')return;
  const p=projects.find(p=>p.id===modal.projectId);if(!p)return;
  const removed=new Set(modal.ids);let changed=true;
  while(changed){changed=false;for(const f of p.files)if(removed.has(f.parentId)&&!removed.has(f.id)){removed.add(f.id);changed=true;}}
  p.files=p.files.filter(f=>!removed.has(f.id));selectedFileIds=[];saveAll();closeModal();render();notify('示例文件夹已删除');
}
function showResultPreview() {
  if(!visibleProjects().some(p=>p.id===activeProjectId))return notify('当前身份没有该项目的查看权限');
  closeModal();
  history.pushState({analysisResult:true,projectId:activeProjectId,detailOrigin:{...detailOrigin}},'',location.href);
  navigate('analysis-result');
}
function switchAnalysisViewer(userId) {
  if(!authorizedProjectMembers(project()).some(member=>member.id===userId))return;
  identity=userId==='owner-1'?'owner':userId===identityUsers.manager?'manager':isSupportPerson(userId)?'support':'member';
  if(identity==='support')supportUserId=userId;
  if(identity==='member')recipientUserId=userId;
  detailOrigin={...detailOrigin,listTab:'mine'};
  const url=new URL(location.href);
  url.searchParams.set('role',identity);
  if(identity==='member')url.searchParams.set('user',userId);else url.searchParams.delete('user');
  if(identity==='support')url.searchParams.set('supportUser',supportUserId);else url.searchParams.delete('supportUser');
  history.replaceState({...history.state,detailOrigin:{...detailOrigin}},'',url);
  render();
}
function backFromAnalysis() {
  if(history.state?.analysisDemoEntry){history.replaceState(null,'');return navigate('detail');}
  if(history.state?.analysisResult)history.back();else navigate('detail');
}
function showCloudDownload() {
  modal={type:'cloud-download'};
  modalFrame('下载派森诺云盘','项目数据下载入口',`<div class="result-preview-panel">${icon('download')}<h3>使用云盘客户端下载项目数据</h3><p>本原型仅演示下载入口，不提供安装包。正式产品接入下载地址后，可在此获取客户端。</p></div>`,'<button class="btn primary" data-close>知道了</button>');
}

function groupCreateCandidates() {
  return memberDirectoryForViewer().filter(u=>u.id!=='owner-1'&&u.id!==currentUserId()&&!isSupportPerson(u));
}
function groupPickerQuery() { return modal.selectedOnly?modal.selectedQuery:modal.memberQuery; }
function groupMemberOptions() {
  const q=accountValue(groupPickerQuery()),selected=new Set(modal.members.map(m=>m.id));
  const people=groupCreateCandidates().filter(u=>(!modal.selectedOnly||selected.has(u.id))&&[u.account,memberRemark(u)].some(value=>accountValue(value).includes(q)));
  const empty=q?'没有匹配的成员，试试其他用户名或别名。':modal.selectedOnly?'还没有选择成员。':'成员列表为空，请先在成员管理中添加。';
  return people.map(u=>{
    const selectedRole=modal.roleDrafts.get(u.id)??'member',account=safe(u.account||'未登记用户名');
    return `<div class="group-member-option"><label class="group-member-pick"><input type="checkbox" data-pick-group-member="${safe(u.id)}" ${selected.has(u.id)?'checked':''}><span><strong class="member-account">${account}</strong>${memberRemark(u)?`<span class="member-remark">${safe(memberRemark(u))}</span>`:''}</span></label><select class="group-picker-role" data-pick-group-role="${safe(u.id)}" aria-label="设置 ${account} 的课题组角色">${groupRoles.map(role=>`<option value="${role}" ${role===selectedRole?'selected':''}>${groupRoleNames[role]}</option>`).join('')}</select></div>`;
  }).join('')||`<div class="picker-empty">${empty}</div>`;
}
function drawGroupPicker(refreshRows=true) {
  if(refreshRows)document.getElementById('groupMemberOptions').innerHTML=groupMemberOptions();
  const count=document.getElementById('groupSelectedCount'),label=`已选 ${modal.members.length} 人`;
  if(count.textContent!==label)count.textContent=label;
  modalRoot.querySelector('[data-group-picker-filter="all"]').setAttribute('aria-pressed',String(!modal.selectedOnly));
  modalRoot.querySelector('[data-group-picker-filter="selected"]').setAttribute('aria-pressed',String(modal.selectedOnly));
  const error=document.getElementById('groupMemberError');error.textContent=modal.memberError;error.hidden=!modal.memberError;
}
function showGroupCreateModal() {
  modalFrame('创建课题组','填写名称，勾选要加入的成员并设置角色。',
    `<form id="groupForm" novalidate><label class="field ${modal.error?'invalid':''}" id="groupNameField"><span class="field-label">课题组名称</span><input id="groupName" type="text" maxlength="40" placeholder="例如：肿瘤早筛课题组" value="${safe(modal.name)}"><span class="field-error">${safe(modal.error||'请输入课题组名称')}</span></label>
    <div class="group-picker-label"><span class="field-label" id="groupPickerLabel">选择成员 <span class="picker-note">可多选</span></span><div class="member-roster-filters" role="group" aria-label="筛选成员"><button class="btn small" type="button" data-group-picker-filter="all" aria-controls="groupMemberOptions" aria-pressed="${!modal.selectedOnly}">全部成员</button><button class="btn small" type="button" data-group-picker-filter="selected" aria-controls="groupMemberOptions" aria-pressed="${modal.selectedOnly}"><span id="groupSelectedCount" aria-live="polite">已选 ${modal.members.length} 人</span></button></div></div>
    <div class="group-search-control">${icon('search')}<input id="groupMemberSearch" type="search" autocomplete="off" aria-label="搜索用户名或别名" aria-controls="groupMemberOptions" placeholder="${isEnglishVersion?'Search username or nickname':'搜索用户名或别名'}" value="${safe(groupPickerQuery())}"></div>
    <div id="groupMemberOptions" class="group-member-options" role="group" aria-labelledby="groupPickerLabel">${groupMemberOptions()}</div>
    <p class="group-member-error" id="groupMemberError" role="alert" ${modal.memberError?'':'hidden'}>${safe(modal.memberError)}</p>
    <p class="member-library-note">创建时仅保存已勾选的成员及其课题组角色。项目权限在「授权项目」中单独设置。</p></form>`,
    `<button class="btn" data-close>${modal.parent?'返回项目协作':'取消'}</button><button class="btn primary" data-create-group-confirm>${modal.parent?'创建并选用':'创建课题组'}</button>`, true);
}
function collabMembers(state,p) {
  const g=group(state.groupId);if(!g)return [];
  const ownerId=p?.members.find(m=>m.role==='owner')?.id;
  const saved=p?groupProjectMembers(g,p):[];
  const candidates=g.members.filter(m=>m.id!==ownerId&&!isSupportPerson(m));
  return [...new Map([...saved,...candidates].map(m=>[m.id,m])).values()];
}
function collabProjectDraft(state,id) {
  state.projectDrafts||={};
  if(!state.projectDrafts[id]){
    const g=group(state.groupId),p=projects.find(p=>p.id===id),members=g&&p?groupProjectMembers(g,p):[];
    state.projectDrafts[id]={memberIds:members.map(m=>m.id),roles:Object.fromEntries(members.map(m=>[m.id,m.role])),dirty:false};
  }
  return state.projectDrafts[id];
}
function collabProjectSource(state) {
  const g=group(state.groupId);
  return state.readOnly||!canEditGroupRoles(g)?groupVisibleProjects(g):[...new Map([...manageableProjects().filter(canConfigureCollaboration),...groupVisibleProjects(g)].map(p=>[p.id,p])).values()];
}
function refreshCollabSelection() { modal.selectedProjectIds.forEach(id=>collabProjectDraft(modal,id)); }
function setCollabGroups(ids) { if(modal?.lockedGroup)return;modal.groupId=ids[0];modal.projectDrafts={};showCollabModal(); }
function changeCollabMember(projectId,id,selected) {
  const p=projects.find(p=>p.id===projectId);
  if(modal?.type!=='collab'||modal.readOnly||!canEditGroupProjectRoles(group(modal.groupId),p)||!collabMembers(modal,p).some(m=>m.id===id))return;
  const draft=collabProjectDraft(modal,projectId);draft.memberIds=selected?[...new Set([...draft.memberIds,id])]:draft.memberIds.filter(x=>x!==id);draft.dirty=true;
}
function selectAllCollabMembers(projectId) { const p=projects.find(p=>p.id===projectId);if(modal?.type!=='collab'||modal.readOnly||!canEditGroupProjectRoles(group(modal.groupId),p))return;const d=collabProjectDraft(modal,projectId);d.memberIds=[...new Set([...d.memberIds,...collabMembers(modal,p).map(m=>m.id)])];d.dirty=true;showCollabModal(); }
function clearCollabMembers(projectId) { if(modal?.type!=='collab'||modal.readOnly||!canEditGroupProjectRoles(group(modal.groupId),projects.find(p=>p.id===projectId)))return;const d=collabProjectDraft(modal,projectId);d.memberIds=[];d.dirty=true;showCollabModal(); }
function collabTechnicalSupportAction(p,d,disabled) {
  const support=projectTechnicalSupportPerson(p);
  if(disabled)return `<span class="collab-technical-support-status${support?' is-added':''}">${support?'已添加技术支持':'未添加技术支持'}</span>`;
  const changed=Object.hasOwn(d,'technicalSupportId');
  const pending=d.technicalSupportId&&projectSupportPeople.find(u=>u.id===d.technicalSupportId&&u.supportType==='technical');
  const assigned=changed?pending:support,user=assigned||defaultTechnicalSupportPerson(p);
  const label=assigned?'取消技术支持':'添加技术支持',action=assigned?'remove':'add';
  const pendingChange=changed&&!!assigned!==!!support;
  return `<button type="button" class="btn small collab-support-button" data-collab-${action}-support="${safe(p.id)}" ${!assigned&&!user?'disabled':''} title="${safe(user?'技术支持：'+user.name+'（'+user.account+'）':'暂未分配技术支持')}">${label}</button>${pendingChange?'<span class="collab-support-pending">待保存</span>':''}`;
}
function addCollabTechnicalSupport(id) {
  if(modal?.type!=='collab'||modal.readOnly||!modal.selectedProjectIds.includes(id)||!canEditGroupRoles(group(modal.groupId)))return;
  const p=projects.find(p=>p.id===id);if(!canConfigureCollaboration(p))return;
  const user=projectTechnicalSupportPerson(p)||defaultTechnicalSupportPerson(p);if(!user)return notify('该项目暂未分配技术支持');
  collabProjectDraft(modal,id).technicalSupportId=user.id;showCollabModal();notify('已选技术支持，保存授权后生效');
}
function removeCollabTechnicalSupport(id) {
  if(modal?.type!=='collab'||modal.readOnly||!modal.selectedProjectIds.includes(id)||!canEditGroupRoles(group(modal.groupId)))return;
  const p=projects.find(p=>p.id===id);if(!canConfigureCollaboration(p))return;
  collabProjectDraft(modal,id).technicalSupportId=null;showCollabModal();notify('已取消技术支持，保存授权后生效');
}
function collabProjectMemberRow(p,m,d,selected,readOnly) {
  const u=person(m.id),identity=memberIdentity(u);
  if(readOnly)return `<div class="collab-member-item" data-collab-member-row="${safe(m.id)}"><span class="collab-member-info">${identity}</span>${memberRoleLabel(m.role,roleNames)}</div>`;
  const checked=selected.has(m.id);
  return `<div class="collab-member-item ${checked?'is-selected':''}" data-collab-member-row="${safe(m.id)}"><label class="collab-member-left"><input type="checkbox" data-collab-member="${safe(m.id)}" data-collab-target="${safe(p.id)}" ${checked?'checked':''}><span class="collab-member-info">${identity}</span></label><select class="collab-member-role" data-collab-role="${safe(m.id)}" data-collab-target="${safe(p.id)}" ${checked?'':'disabled'} aria-label="${safe(p.name)}中${safe(u.account)}的项目角色">${projectRoles.map(role=>`<option value="${role}" ${(d.roles[m.id]||'member')===role?'selected':''}>${roleNames[role]}</option>`).join('')}</select></div>`;
}
function showCollabModal() {
  const state=modal,g=group(state.groupId),readOnly=state.readOnly||!canEditGroupRoles(g);
  if(!g||!mySpaces().some(item=>item.id===g.id))return closeModal();
  const source=collabProjectSource(state),q=accountValue(state.projectQuery),filtered=source.filter(p=>`${p.name} ${p.contract||''} ${p.code} ${p.ticket}`.toLowerCase().includes(q));
  const selectedProjects=source.filter(p=>state.selectedProjectIds.includes(p.id));
  const scroll=modalRoot.querySelector('.modal-body')?.scrollTop||0,ps=modalRoot.querySelector('.collab-project-options')?.scrollTop||0,ms=modalRoot.querySelector('.collab-member-options')?.scrollTop||0;
  const projectCards=filtered.map(p=>`<div class="collab-project-option ${state.selectedProjectIds.includes(p.id)?'is-selected':''}" data-collab-project-card="${safe(p.id)}"><input type="checkbox" data-collab-project="${safe(p.id)}" aria-label="选择项目 ${safe(p.name)}" ${state.selectedProjectIds.includes(p.id)?'checked':''}><div class="collab-project-card-content"><button class="collab-project-title" data-open-project="${safe(p.id)}">${safe(p.name)}</button><small>合同编号：${safe(p.contract||'—')}</small><div class="collab-project-card-actions">${readOnly?`<button class="btn quiet small text-primary" data-project-analysis="${safe(p.id)}">查看分析记录</button>`:''}${canExitProject(p)?`<button class="btn quiet small danger" data-exit-project="${safe(p.id)}">退出项目</button>`:''}</div></div></div>`).join('');
  const memberSections=selectedProjects.map(p=>{
    const d=collabProjectDraft(state,p.id),disabled=readOnly||!canConfigureCollaboration(p),selected=new Set(d.memberIds);
    const data=pagedMembers(disabled?groupProjectMembers(g,p):collabMembers(state,p),'',d.page);d.page=data.page;
    const count=disabled?`共 ${data.total} 人`:`已选 ${selected.size} 人`;
    const rows=data.items.map(m=>collabProjectMemberRow(p,m,d,selected,disabled)).join('');
    return `<section class="collab-project-members ${disabled?'is-readonly':''}" data-collab-project-members="${safe(p.id)}"><div class="collab-project-member-heading"><h4>${safe(p.name)}</h4><div class="collab-project-member-actions"><span>${count}</span>${collabTechnicalSupportAction(p,d,disabled)}</div></div>${disabled?'':`<div class="collab-selection-tools"><button data-select-all-collab-members data-collab-target="${safe(p.id)}">全选成员</button><button data-clear-collab-members data-collab-target="${safe(p.id)}">取消全选</button></div>`}${rows||'<div class="picker-empty">暂无项目成员</div>'}${data.total>10?memberPageButtons(data,'data-collab-member-page',`data-collab-target="${safe(p.id)}"`):''}</section>`;
  }).join('');
  const body=`<div class="collab-group-heading"><span>课题组名称</span><strong>${safe(g.name)}</strong><small>${g.members.length} 位成员</small></div><div class="picker-layout"><section class="picker-block collab-projects-panel"><div class="picker-heading"><h3>项目列表 <span class="picker-note">可多选</span></h3><span>已选 ${selectedProjects.length} 个</span></div><label class="collab-project-search">${icon('search')}<input id="collabProjectSearch" type="search" placeholder="搜索项目名称或合同编号" value="${safe(state.projectQuery)}"></label><div class="collab-selection-tools"><label><input type="checkbox" data-select-all-collab-projects ${filtered.length&&filtered.every(p=>state.selectedProjectIds.includes(p.id))?'checked':''}>全选当前项目</label><button data-clear-collab-projects>取消全选</button></div><div class="collab-project-options">${projectCards||'<div class="picker-empty">暂无匹配项目</div>'}</div></section><section class="picker-block collab-members-panel"><div class="picker-heading"><h3>项目成员与角色</h3><span>${selectedProjects.length} 个项目</span></div><div class="collab-member-options">${memberSections||'<div class="picker-empty collab-no-project">请先在左侧选择项目</div>'}</div></section></div><p class="inline-collab-summary">${readOnly?'勾选项目只切换要查看的名单。点击项目名称进入详情。':'按项目分别设置成员与角色；仅保存已选且有管理权限的项目。取消选择不撤回原授权。'}</p>`;
  modalFrame(readOnly?'查看项目':'授权项目',readOnly?'查看参与项目的成员及其角色。名单仅供查看。':'选择项目后，为每个项目分别授权成员。',body,readOnly?'<button class="btn" data-close>关闭</button>':`<button class="btn" data-close>取消</button><button class="btn primary" data-confirm-collab ${!selectedProjects.some(canConfigureCollaboration)?'disabled':''}>保存授权</button>`,true);
  modalRoot.querySelector('.modal').classList.toggle('collaboration-readonly',readOnly);
  modalRoot.querySelector('.modal-body').scrollTop=scroll;modalRoot.querySelector('.collab-project-options').scrollTop=ps;modalRoot.querySelector('.collab-member-options').scrollTop=ms;
}
function showModal() {
  if(!modal) return;
    if(modal.type==='project-exit')return showProjectExitModal();
  if(modal.type==='group-exit')return showGroupExitModal();
  if(modal.type==='share')return showShareModal();
  if(modal.type==='share-cancel')return showCancelShareModal();
  if(modal.type==='folder-create')return showFolderModal();
  if(modal.type==='group-create') return showGroupCreateModal();
  if(modal.type==='group-delete') return showGroupDeleteModal();
  if(modal.type==='group-members') return showGroupMembersModal();
  if(modal.type==='group-roles') return showGroupRolesModal();
  if(modal.type==='directory-add') return showDirectoryAddModal();
  if(modal.type==='member-alias-edit')return showMemberAliasEditModal();
  if(modal.type==='directory-remove') return showDirectoryRemoveModal();
  if(modal.type==='collab') return showCollabModal();
  if(modal.type==='add')return showMemberAccountLookup(modal.target==='group'?'添加课题组成员':'添加项目成员');
  if(modal.type==='edit') {
    modalFrame('调整项目角色',`为 ${safe(person(modal.id).name)} 设置新的协作权限`,
      `<span class="field-label">选择角色</span>${rolesRadio(modal.role)}<div class="verify-hint" style="margin-top:16px">项目所有者不可在这里调整；角色变化仅对当前项目生效。</div>`,
      '<button class="btn" data-close>取消</button><button class="btn primary" data-save-role>保存角色</button>'); return;
  }
  if(modal.type==='remove') {
    modalFrame('移除项目成员','确认后，此人将无法继续访问本项目的协作内容',
      `<p>确定从「${safe(project().name)}」移除 <strong>${safe(person(modal.id).name)}</strong> 吗？</p><div class="confirm-warning">这不会删除对方的云平台账号，也不会影响其在其他项目的角色。</div>`,
      '<button class="btn" data-close>取消</button><button class="btn danger" data-confirm-remove>确认移除</button>');
  }
}
function submitMemberAdd() {
  if(!modal||!['add','directory-add'].includes(modal.type))return;
  if(modal.type==='add'&&modal.target==='project'?!canManageCollaborationMembers():!canManageGroups())return;
  if(modal.type==='add'&&modal.target==='group'&&!canEditGroupMembers(group(modal.groupId)))return closeModal();
  const user=validateMemberDetails();if(!user)return;
  if(identity==='manager'&&!directory.some(u=>u.id===user.id||u.demoSourceId===user.id))return lookupError('只能添加项目拥有者成员列表中已有的成员');
  modal.user=user;
  if(modal.type==='directory-add')return confirmDirectoryAdd();
  const container=modal.target==='group'?group(modal.groupId)?.members:projectMemberList();if(!container)return;
  if(!isRepeatableDemoAccount(modal.user)&&container.some(m=>m.id===modal.user.id))return lookupError('该成员已在当前名单中');
  const role=selectedMemberRole(modal.user),u={...memberForAddition(modal.user,role),remark:modal.remark,memberAliasDefined:true,memberLookupKey:modal.lookupKey};
  const existing=directory.find(d=>d.id===u.id);if(existing){existing.remark=u.remark;existing.memberAliasDefined=true;existing.memberLookupKey=u.memberLookupKey;}else directory.push({...u});updateMemberAlias(u.id,u.remark);
  if(modal.target==='project'){project().directCollabMembers.push({id:u.id,role,invitedBy:currentUserId()});project().hasCollaborated=true;rebuildProjectMembers(project());}else container.push({id:u.id,role});
  saveAll();closeModal();render();notify('成员添加成功');
}
function confirmGroupCreate() {
  if(!canCreateGroups()||modal?.type!=='group-create')return;
  modal.name=document.getElementById('groupName').value.trim();modal.error='';modal.memberError='';
  if(!modal.name)modal.error='请输入课题组名称';
  else if(groups.some(g=>g.name===modal.name))modal.error='课题组名称已存在';
  if(modal.members.some(isSupportPerson))return notify('支持人员仅能通过项目列表添加');
  const members=modal.members.filter(m=>m.id!==currentUserId()).map(({id})=>({id,role:modal.roleDrafts.get(id)??'member'}));
  if(!members.length)modal.memberError='请至少选择一位成员';
  else {const candidates=new Set(groupCreateCandidates().map(u=>u.id));if(members.some(m=>!candidates.has(m.id)))modal.memberError='成员必须先加入成员管理列表';}
  if(!modal.memberError&&members.some(m=>!groupRoles.includes(m.role)))modal.memberError='角色无效，请重新选择';
  if(modal.error||modal.memberError){showGroupCreateModal();document.getElementById(modal.error?'groupName':'groupMemberSearch').focus();return;}
  const id='group-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),parent=modal.parent,now=new Date().toLocaleString('zh-CN',{hour12:false});
  members.forEach(m=>ensureDirectoryPerson(m.id));
  groups.push({id,name:modal.name,members:structuredClone(members),ownerId:currentUserId(),createdAt:now});saveAll();if(!parent&&['team','spaces'].includes(page)){page='spaces';spaceTab='owned';}
  if(parent?.type==='collab'){modal=parent;setCollabGroups([id]);return notify('课题组已创建并选用');}
  closeModal();render();notify('课题组已创建，可在项目协作中选用');
}
function confirmCollab() {
  if(modal?.type!=='collab'||modal.readOnly)return;
  const state=modal,g=group(state.groupId),source=new Set(collabProjectSource(state).map(p=>p.id));
  if(!canEditGroupRoles(g))return notify('当前账号不能管理该课题组');
  const targets=projects.filter(p=>source.has(p.id)&&state.selectedProjectIds.includes(p.id)&&canConfigureCollaboration(p));
  if(!targets.length)return notify('请至少选择一个有管理权限的项目');
  const recordsForGroup=groupCollabRecords(g);
  const plans=targets.map(p=>({p,d:collabProjectDraft(state,p.id),records:recordsForGroup.filter(r=>r.projectId===p.id)}));
  const available=new Set(collabMembers(state).map(m=>m.id));
  for(const {p,d,records} of plans){
    const prior=records.flatMap(r=>r.members||[]);
    if(d.technicalSupportId&&!projectSupportPeople.some(u=>u.id===d.technicalSupportId&&u.supportType==='technical'))return notify('技术支持信息无效，请重新选择');
    if(!records.length&&!d.memberIds.length)return notify(`请为「${p.name}」选择项目成员`);
    if(d.memberIds.some(id=>!available.has(id)&&!prior.some(m=>m.id===id))||d.memberIds.some(id=>!projectRoles.includes(d.roles[id]||'member')))return notify('成员或项目角色无效，请重新选择');
  }
  const now=new Date().toLocaleString('zh-CN',{hour12:false});
  for(const {p,d,records} of plans){
    if(d.technicalSupportId===null){
      const removed=assignedProjectSupportPeople(p).filter(user=>user.supportType==='technical');
      if(removed.length){
        p.technicalSupportRevocations??={};
        for(const user of removed)p.technicalSupportRevocations[user.id]={revokedAt:new Date().toISOString(),revokedBy:currentUserId()};
      }
      if(projectSupportPeople.some(u=>u.id===p.supportAssignment?.personId&&u.supportType==='technical'))p.supportAssignment=null;
      if(projectSupportPeople.some(u=>u.id===p.technicalSupportAssignment?.personId&&u.supportType==='technical'))p.technicalSupportAssignment=null;
      rebuildProjectMembers(p);
    }
    if(d.technicalSupportId&&!projectTechnicalSupportPerson(p)){
      const assignment={personId:d.technicalSupportId,source:'project',addedAt:new Date().toISOString(),addedBy:currentUserId()};
      if(p.supportAssignment)p.technicalSupportAssignment=assignment;else {p.supportAssignment=assignment;p.supportContactId=assignment.personId;}
      p.exitedUserIds=(p.exitedUserIds||[]).filter(id=>id!==d.technicalSupportId);rebuildProjectMembers(p);
    }
    if(records.length&&!d.dirty)continue;
    const members=d.memberIds.map(id=>({id,role:d.roles[id]||'member'}));
    p.exitedUserIds=(p.exitedUserIds||[]).filter(id=>!members.some(m=>m.id===id));
    if(records.length){records[0].members=[...records.flatMap(r=>r.members||[]).filter(m=>m.role==='owner'),...members];records[0].updatedAt=now;const duplicates=new Set(records.slice(1));collabRecords=collabRecords.filter(r=>!duplicates.has(r));}
    else collabRecords.push({id:'record-'+Date.now()+'-'+p.id+'-'+g.id,projectId:p.id,projectName:p.name,code:p.code,initiatedBy:currentUserId(),groupId:g.id,groupName:g.name,members,createdAt:now,status:'协作中'});
    p.hasCollaborated=true;rebuildProjectMembers(p);
  }
  saveAll();closeModal();selectedProjectIds=[];render();notify(`已保存 ${targets.length} 个项目的授权`);
}

main.addEventListener('click', e => {
  const a=e.target.closest('button'); if(!a||a.disabled) return;
  if(a.dataset.supportAuthFilter&&Object.hasOwn(supportAuthFilterOptions,a.dataset.supportAuthFilter)){supportAuthFilter=a.dataset.supportAuthFilter;supportListPage=1;openProjectSearch=null;render();main.querySelector('[data-project-search="supportAuthFilter"]')?.focus({preventScroll:true});return;}
  if(a.hasAttribute('data-support-auth-help')){a.setAttribute('aria-expanded',String(a.getAttribute('aria-expanded')!=='true'));return;}
  if(a.dataset.supportProjectAnalysis)return openSupportProject(a.dataset.supportProjectAnalysis,true);
  if(a.dataset.supportProjectDetail)return openSupportProject(a.dataset.supportProjectDetail);
  if(a.dataset.supportListPage){supportListPage=Number(a.dataset.supportListPage);return render();}
  if(a.hasAttribute('data-refresh-support-projects')){render();return notify('支持项目已刷新');}
  if(a.dataset.projectAuthorization)return openProjectAuthorization(a.dataset.projectAuthorization);
  if(a.dataset.projectAnalysis&&page==='spaces')return openGroupProjectDetail(a.dataset.projectAnalysis,true);
  if(a.dataset.groupMemberPreview)return openGroupMembers(a.dataset.groupMemberPreview,{readOnly:a.hasAttribute('data-roster-read-only')});

  if(a.dataset.saveAlias)return saveInlineAlias(a.dataset.saveAlias);
  if(a.hasAttribute('data-cancel-alias')){aliasEditId=null;return render();}
  if(a.dataset.addProjectSupport)return addProjectSupport(a.dataset.addProjectSupport);
  if(a.dataset.copyTicket) return copyProjectTicket(a.dataset.copyTicket);
  if(a.hasAttribute('data-back-project-list')) return backToProjectOrigin();
  if(a.dataset.nav) return navigate(a.dataset.nav);
  if(a.dataset.projectSearch){const id=a.dataset.projectSearch;openProjectSearch=openProjectSearch===id?null:id;render();if(openProjectSearch)document.getElementById(id)?.focus({preventScroll:true});return;}
  if(a.dataset.clearProjectSearch){const id=a.dataset.clearProjectSearch;if(id==='projectTicketSearch')projectTicketSearch='';else projectCodeSearch='';if(page==='support-projects')supportListPage=1;render();document.getElementById(id)?.focus({preventScroll:true});return;}
  if(a.dataset.openProject) return page==='spaces'?openGroupProjectDetail(a.dataset.openProject):openProjectDetail(a.dataset.openProject,a.dataset.collabRecord||null);
  if(a.dataset.groupRoles) return openGroupRoles(a.dataset.groupRoles);
  if(a.dataset.spaceTab){spaceTab=a.dataset.spaceTab;search='';return render();}
  if(a.dataset.collaborationDemo){activeProjectId=a.dataset.collaborationDemo;detailOrigin={page,listTab};return showResultPreview();}
  if(a.hasAttribute('data-show-result'))return showResultPreview();
  if(a.hasAttribute('data-cloud-download'))return showCloudDownload();
  if(a.hasAttribute('data-create-folder'))return openCreateFolder();
  if(a.hasAttribute('data-delete-selected-files'))return openFileRemoval(selectedFileIds);
  if(a.dataset.deleteFile)return openFileRemoval([a.dataset.deleteFile]);
  if(a.dataset.openFolder){const folder=currentProjectFiles().find(f=>f.id===a.dataset.openFolder);if(folder){filePath.push(folder.id);selectedFileIds=[];return render();}}
  if(a.hasAttribute('data-file-path')){filePath=filePath.slice(0,Number(a.dataset.filePath)+1);selectedFileIds=[];return render();}
  if(a.dataset.cancelCollab)return openCancelCollab(a.dataset.cancelCollab);
  if(a.dataset.listTab){listTab=['mine','received','shared'].includes(a.dataset.listTab)?a.dataset.listTab:'mine';selectedProjectIds=[];search='';resetProjectSearch();return render();}
  if(a.hasAttribute('data-clear-projects')){selectedProjectIds=[];return render();}
  if(a.hasAttribute('data-add-directory')) return openDirectoryAdd();
  if(a.dataset.editMemberAlias)return openMemberAliasEdit(a.dataset.editMemberAlias);
  if(a.dataset.removeDirectory)return openDirectoryRemove(a.dataset.removeDirectory);
  if(a.hasAttribute('data-create-group')) return openGroupCreate();
  if(a.dataset.addGroupRoster)return openGroupMembers(a.dataset.addGroupRoster,{add:true});
  if(a.dataset.groupMembers) return openGroupMembers(a.dataset.groupMembers);
  if(a.dataset.deleteGroup) return openGroupDelete(a.dataset.deleteGroup);
  if(a.dataset.exitGroup) return openExitGroup(a.dataset.exitGroup);
  if(a.dataset.openCollab)return openCollab(a.dataset.openCollab,[],null,false,true);
  if(a.hasAttribute('data-collab-selected')){const ids=filteredProjects().filter(p=>selectedProjectIds.includes(p.id)&&canConfigureCollaboration(p)).map(p=>p.id);return openCollab(null,ids);}
  if(a.dataset.collabOne){const p=projects.find(p=>p.id===a.dataset.collabOne);const gid=projectRecords(p).find(r=>collaborationGroups().some(g=>g.id===r.groupId))?.groupId||null;return openCollab(gid,[p.id],null,p.collab);}
  if(a.dataset.manageRecord){const r=collabRecords.find(x=>x.id===a.dataset.manageRecord);if(!r) return;return openCollab(r.groupId||groups.find(g=>g.name===r.groupName)?.id,[r.projectId],r.id);}
  if(a.dataset.shareProject)return openShare(a.dataset.shareProject);
});
document.querySelector('.sidebar').addEventListener('click',e=>{const menu=e.target.closest('[data-project-menu],[data-support-list-menu]');if(menu){const supportList=menu.hasAttribute('data-support-list-menu');const open=supportList?(supportListMenuOpen=!supportListMenuOpen):(projectMenuOpen=!projectMenuOpen);document.getElementById(menu.getAttribute('aria-controls')).hidden=!open;menu.setAttribute('aria-expanded',String(open));return;}const a=e.target.closest('[data-nav],.brand');if(a){e.preventDefault();if(a.disabled||a.getAttribute('aria-disabled')==='true')return;navigate(a.dataset.nav||'projects');}});
main.addEventListener('input',e=>{
  if(['projectTicketSearch','projectCodeSearch'].includes(e.target.id)){
    const id=e.target.id,pos=e.target.selectionStart,scroll=main.querySelector('.table-scroll')?.scrollLeft||0;
    if(id==='projectTicketSearch')projectTicketSearch=e.target.value;else projectCodeSearch=e.target.value;
    if(page==='support-projects')supportListPage=1;
    render();const next=document.getElementById(id);next.focus({preventScroll:true});try{next.setSelectionRange(pos,pos);}catch{}const table=main.querySelector('.table-scroll');if(table)table.scrollLeft=scroll;
    return;
  }
  if(['memberSearch','groupSearch','spaceSearch','supportProjectSearch'].includes(e.target.id)){
    const id=e.target.id,pos=e.target.selectionStart;search=e.target.value;if(id==='supportProjectSearch')supportListPage=1;render();const next=document.getElementById(id);next.focus();try{next.setSelectionRange(pos,pos);}catch{}
  }
});
main.addEventListener('change',e=>{
  if(e.target.id==='supportPageSize'){supportPageSize=Number(e.target.value)||10;supportListPage=1;return render();}
  if(e.target.dataset.selectFile){const id=e.target.dataset.selectFile;selectedFileIds=e.target.checked?[...new Set([...selectedFileIds,id])]:selectedFileIds.filter(x=>x!==id);return render();}
  if(e.target.hasAttribute('data-select-all-files')){selectedFileIds=e.target.checked?currentProjectFiles().map(f=>f.id):[];return render();}
  if(e.target.dataset.selectProject){const id=e.target.dataset.selectProject;if(!canConfigureCollaboration(projects.find(p=>p.id===id)))return;selectedProjectIds=e.target.checked?[...new Set([...selectedProjectIds,id])]:selectedProjectIds.filter(x=>x!==id);return render();}
  if(e.target.hasAttribute('data-select-all-projects')){const ids=filteredProjects().filter(canConfigureCollaboration).map(p=>p.id);selectedProjectIds=e.target.checked?[...new Set([...selectedProjectIds,...ids])]:selectedProjectIds.filter(id=>!ids.includes(id));return render();}
  if(e.target.id==='visitorDownload'&&canManage()){project().visitorDownload=e.target.checked;saveAll();render();notify('项目访问者下载权限已更新');}
});
document.querySelectorAll('[data-preview-role]').forEach(button=>button.addEventListener('click',()=>switchPreviewRole(button.dataset.previewRole)));
document.getElementById('recipientSelect').addEventListener('change',e=>switchPreviewRole('member',e.target.value));
document.getElementById('supportSelect').addEventListener('change',e=>switchPreviewRole('support',e.target.value));
modalRoot.addEventListener('click',e=>{
  if(e.target===modalRoot||e.target.closest('[data-close]')) return dismissModal();
  const a=e.target.closest('button');if(!a||a.disabled||!modal) return;
  if(a.dataset.openProject)return openGroupProjectDetail(a.dataset.openProject);
  if(a.dataset.projectAnalysis)return openGroupProjectDetail(a.dataset.projectAnalysis,true);
  if(a.hasAttribute('data-result-to-data')){closeModal();tab='data';return render();}
  if(a.hasAttribute('data-confirm-project-exit'))return confirmExitProject();
  if(a.hasAttribute('data-confirm-group-exit'))return confirmExitGroup();
  if(a.dataset.addProjectsFromView)return openCollab(a.dataset.addProjectsFromView,[],null,false,true);
  if(a.dataset.viewCollabProject)return openCollab(modal.groupId,[a.dataset.viewCollabProject],null,true,true);
  if(a.dataset.addProjectSupport){addProjectSupport(a.dataset.addProjectSupport);if(modal?.type==='collab')showCollabModal();return;}
  if(a.dataset.exitProject)return openExitProject(a.dataset.exitProject);
  if(a.hasAttribute('data-clear-collab-projects')){modal.selectedProjectIds=[];return showCollabModal();}
  if(a.dataset.managedMemberPage&&modal.type==='group-members'){modal.memberPage=Number(a.dataset.managedMemberPage);drawManagedRoster();modalRoot.querySelector('.group-member-list').scrollTop=0;return;}
  if(a.dataset.memberRosterFilter&&modal.type==='group-members'&&!modal.readOnly){
    modal.rosterFilter=a.dataset.memberRosterFilter;modal.memberPage=1;drawManagedRoster();document.getElementById('managedRosterRows').scrollTop=0;return;
  }
  if(a.dataset.stageGroupMember)return stageGroupMember(a.dataset.stageGroupMember);
  if(a.dataset.undoGroupAddition)return stageGroupMember(a.dataset.undoGroupAddition,true);
  if(a.dataset.collabAddSupport)return addCollabTechnicalSupport(a.dataset.collabAddSupport);
  if(a.dataset.collabRemoveSupport)return removeCollabTechnicalSupport(a.dataset.collabRemoveSupport);
  if(a.hasAttribute('data-toggle-member-lookup')){modal.lookupOpen=!modal.lookupOpen;return drawMemberLookupOptions();}
  if(a.dataset.pickMemberLookup){const u=platformAccounts.find(u=>u.id===a.dataset.pickMemberLookup);if(!u)return;const input=document.getElementById(memberFieldIds[modal.lookupKey]);input.value=memberLookupValue(u,modal.lookupKey);modal.lookupOpen=false;updateMemberLookup(input);return input.focus();}
  if(a.dataset.collabMemberPage&&modal.type==='collab'){const d=collabProjectDraft(modal,a.dataset.collabTarget);d.page=Number(a.dataset.collabMemberPage);return showCollabModal();}
  if(!canManage()&&!(modal.type==='group-create'&&canCreateGroups())&&!(canManageGroups()&&['group-delete','group-members','group-roles','add','directory-add'].includes(modal.type)))return closeModal();
  if(a.dataset.removeGroupMember)return stageGroupMemberRemoval(a.dataset.removeGroupMember);
  if(a.hasAttribute('data-confirm-delete-group'))return confirmGroupDelete();
  if(a.hasAttribute('data-save-group-members'))return saveGroupMembers();
  if(a.hasAttribute('data-save-group-roles'))return saveGroupRoles();
  if(a.dataset.undoGroupMember)return stageGroupMemberRemoval(a.dataset.undoGroupMember,true);
  if(a.hasAttribute('data-confirm-folder'))return confirmFolder();
  if(a.hasAttribute('data-confirm-file-remove'))return removeProjectFiles();
  if(a.hasAttribute('data-add-share-user')){e.preventDefault();return addShareUser();}
  if(a.dataset.removeShareUser&&modal.type==='share'){modal.selectedUserIds=modal.selectedUserIds.filter(id=>id!==a.dataset.removeShareUser);modal.error='';return showShareModal();}
  if(a.hasAttribute('data-save-share'))return saveShare();
  if(a.hasAttribute('data-open-share-cancel')&&modal.type==='share')return openCancelShare(modal.projectId,modal);
  if(a.hasAttribute('data-keep-share')&&modal.type==='share-cancel'){if(modal.previous){modal=modal.previous;return showShareModal();}return closeModal();}
  if(a.hasAttribute('data-confirm-share-cancel'))return cancelShare();
  if(a.hasAttribute('data-directory-add-confirm'))return confirmDirectoryAdd();
  if(a.hasAttribute('data-confirm-directory-remove'))return confirmDirectoryRemove();
  if(a.hasAttribute('data-create-group-confirm'))return confirmGroupCreate();
  if(a.hasAttribute('data-new-collab-group'))return;
  if(a.hasAttribute('data-clear-collab-groups'))return setCollabGroups([]);
  if(a.dataset.groupPickerFilter&&modal.type==='group-create'){
    modal.selectedOnly=a.dataset.groupPickerFilter==='selected';
    document.getElementById('groupMemberSearch').value=groupPickerQuery();
    drawGroupPicker();document.getElementById('groupMemberOptions').scrollTop=0;return;
  }
  if(a.hasAttribute('data-select-all-collab-members'))return selectAllCollabMembers(a.dataset.collabTarget);
  if(a.hasAttribute('data-clear-collab-members'))return clearCollabMembers(a.dataset.collabTarget);
  if(a.hasAttribute('data-confirm-collab'))return confirmCollab();
  if(a.hasAttribute('data-save-role')&&modal.type==='edit'){
    if(!canManageCollaborationMembers())return closeModal();
    const m=projectMemberList().find(x=>x.id===modal.id);if(!m||m.role==='owner'||isSupportPerson(m))return closeModal();
    m.role=modalRoot.querySelector('input[name=role]:checked')?.value||m.role;syncRecords(project().id);saveAll();closeModal();render();return notify('成员角色已更新');
  }
  if(a.hasAttribute('data-confirm-remove')&&modal.type==='remove'){
    if(!canManageCollaborationMembers())return closeModal();
    const m=projectMemberList().find(x=>x.id===modal.id);if(!m||m.role==='owner'||isSupportPerson(m))return closeModal();
    project().members=project().members.filter(x=>x.id!==modal.id);syncRecords(project().id);saveAll();closeModal();render();return notify('成员已从项目中移除');
  }
});
modalRoot.addEventListener('submit',e=>{e.preventDefault();if(!canManage()&&!(e.target.id==='groupForm'&&canCreateGroups())&&!(canManageGroups()&&e.target.id==='memberAddForm'))return;if(e.target.id==='folderForm')confirmFolder();else if(e.target.id==='shareForm')addShareUser();else if(e.target.id==='memberAliasForm')saveMemberAlias();else if(e.target.id==='managerMemberAddForm')confirmManagerMemberAdd();else if(e.target.id==='memberAddForm')submitMemberAdd();else if(e.target.id==='groupForm')confirmGroupCreate();});
modalRoot.addEventListener('input',e=>{
  if(!modal)return;
  e.target.closest('.field')?.classList.remove('invalid');
  if(e.target.id==='shareAccount'){modal.account=e.target.value;modal.error='';e.target.setAttribute('aria-invalid','false');e.target.closest('.share-account-control').classList.remove('invalid');document.getElementById('shareAccountError').hidden=true;drawShareAccountLookup();}
  if(e.target.id==='groupRosterSearch'&&modal.type==='group-members'){modal.rosterQuery=e.target.value;modal.memberPage=1;drawManagedRoster();document.getElementById('managedRosterRows').scrollTop=0;return;}
  if(e.target.id==='collabProjectSearch'){const pos=e.target.selectionStart;modal.projectQuery=e.target.value;showCollabModal();const input=document.getElementById('collabProjectSearch');input.focus({preventScroll:true});try{input.setSelectionRange(pos,pos);}catch{}return;}
  if(e.target.id==='folderName')modal.name=e.target.value;
  if(e.target.id==='memberRemark'){modal.remark=e.target.value;e.target.setAttribute('aria-invalid','false');}
  if(e.target.dataset.memberField){modal.lookupOpen=!!e.target.value.trim();return updateMemberLookup(e.target);}
  if(e.target.id==='groupName'){modal.name=e.target.value;modal.error='';}
  if(e.target.id==='groupMemberSearch'&&modal.type==='group-create'){
    if(modal.selectedOnly)modal.selectedQuery=e.target.value;else modal.memberQuery=e.target.value;
    drawGroupPicker();document.getElementById('groupMemberOptions').scrollTop=0;
  }
});
modalRoot.addEventListener('change',e=>{
  if(!modal)return;
  if(modal.type==='collab'&&e.target.dataset.collabProject){const id=e.target.dataset.collabProject;if(!collabProjectSource(modal).some(p=>p.id===id))return;modal.selectedProjectIds=e.target.checked?[...new Set([...modal.selectedProjectIds,id])]:modal.selectedProjectIds.filter(x=>x!==id);return showCollabModal();}
  if(modal.type==='collab'&&e.target.hasAttribute('data-select-all-collab-projects')){const q=accountValue(modal.projectQuery),ids=collabProjectSource(modal).filter(p=>`${p.name} ${p.contract||''} ${p.code} ${p.ticket}`.toLowerCase().includes(q)).map(p=>p.id);modal.selectedProjectIds=e.target.checked?[...new Set([...modal.selectedProjectIds,...ids])]:modal.selectedProjectIds.filter(id=>!ids.includes(id));return showCollabModal();}
  if(modal.readOnly||(!canManage()&&!canManageGroups()&&!(modal.type==='group-create'&&canCreateGroups())))return;
  if(e.target.dataset.groupMemberRole&&modal.type==='group-members'){if(groupRoles.includes(e.target.value))modal.roleDrafts[e.target.dataset.groupMemberRole]=e.target.value;return;}
  if(e.target.id==='memberLookupType'){modal.remark=document.getElementById('memberRemark')?.value||'';modal.lookupKey=e.target.value;modal.error='';return showModal();}
  if(e.target.name==='role'&&projectRoles.includes(e.target.value)){modal.selectedRole=e.target.value;return;}
  if(modal.type==='collab'&&e.target.dataset.collabRole){
    const id=e.target.dataset.collabRole,pid=e.target.dataset.collabTarget;
    if(!isSupportPerson(id)&&canEditGroupProjectRoles(group(modal.groupId),projects.find(p=>p.id===pid))&&projectRoles.includes(e.target.value)){
      const d=collabProjectDraft(modal,pid);if(d.memberIds.includes(id)){d.roles[id]=e.target.value;d.dirty=true;}
    }
    return;
  }
  if(e.target.hasAttribute('data-collab-download')){modal.downloadOverride=e.target.checked;return;}
  if(e.target.dataset.pickGroupRole&&modal.type==='group-create'){
    const id=e.target.dataset.pickGroupRole;
    if(canCreateGroups()&&groupRoles.includes(e.target.value)&&groupCreateCandidates().some(u=>u.id===id))modal.roleDrafts.set(id,e.target.value);
    return;
  }
  if(e.target.dataset.pickGroupMember&&modal.type==='group-create'){
    const id=e.target.dataset.pickGroupMember;
    if(e.target.checked){
      if(!groupCreateCandidates().some(u=>u.id===id)||!memberAccountIsUnique(id)){
        e.target.checked=false;return notify('该账户不可添加，请重新核对');
      }
      if(!modal.members.some(m=>m.id===id))modal.members.push({id});
    }else modal.members=modal.members.filter(m=>m.id!==id);
    modal.memberError='';
    const selectedOnly=modal.selectedOnly,options=document.getElementById('groupMemberOptions');
    const index=selectedOnly?[...options.querySelectorAll('input')].indexOf(e.target):-1;
    drawGroupPicker(selectedOnly);
    if(selectedOnly){
      const inputs=options.querySelectorAll('input');
      (inputs[Math.max(0,Math.min(index,inputs.length-1))]||modalRoot.querySelector('[data-group-picker-filter="selected"]')).focus();
    }
    return;
  }
  if(e.target.hasAttribute('data-select-all-collab-groups'))return;
  if(e.target.dataset.collabGroup){const gid=e.target.dataset.collabGroup;return setCollabGroups(e.target.checked?[...modal.selectedGroupIds,gid]:modal.selectedGroupIds.filter(x=>x!==gid));}
  if(e.target.dataset.collabMember){const id=e.target.dataset.collabMember,pid=e.target.dataset.collabTarget;changeCollabMember(pid,id,e.target.checked);showCollabModal();modalRoot.querySelector(`[data-collab-project-members="${pid}"] [data-collab-member="${id}"]`)?.focus({preventScroll:true});return;}
  if(e.target.dataset.groupRole){const m=modal.members.find(x=>x.id===e.target.dataset.groupRole);if(m&&!isSupportPerson(m))m.role=e.target.value;}
});
document.addEventListener('click',e=>{if(!e.target.closest('.support-auth-info'))main.querySelector('[data-support-auth-help][aria-expanded="true"]')?.setAttribute('aria-expanded','false');if(modal?.lookupOpen&&!e.target.closest('.member-lookup-control,.member-lookup-options')){modal.lookupOpen=false;drawMemberLookupOptions();}if(openProjectSearch&&!e.target.closest('.project-search-control'))closeProjectSearch();});
window.addEventListener('resize',positionProjectSearch);
document.addEventListener('scroll',positionProjectSearch,true);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')main.querySelector('[data-support-auth-help][aria-expanded="true"]')?.setAttribute('aria-expanded','false');
  if(openProjectSearch&&(e.key==='Escape'||(e.key==='Enter'&&openProjectSearch!=='supportAuthFilter'))&&modalRoot.hidden){const id=openProjectSearch;closeProjectSearch();main.querySelector(`[data-project-search="${id}"]`)?.focus({preventScroll:true});if(e.key==='Escape')return;}
  if(e.key==='Escape'&&!modalRoot.hidden){if(!confirmRoot.hidden){closeConfirmation();document.getElementById('account')?.focus();}else dismissModal();}
  if(e.key==='Tab'&&!modalRoot.hidden){const els=[...modalRoot.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),a[href]')].filter(el=>el.offsetParent!==null);const first=els[0],last=els.at(-1);if(!first)return;if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
  if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)&&e.target.getAttribute('role')==='tab'){
    e.preventDefault();const buttons=[...main.querySelectorAll('[role=tab]')],i=buttons.indexOf(e.target),next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[next].click();main.querySelectorAll('[role=tab]')[next].focus();
  }
});
saveAll();
chooseRoleLanding();
if(!history.state?.analysisResult&&document.body.hasAttribute('data-start-collaboration-analysis')){
  const demoProject=visibleProjects().find(p=>p.id==='analysis'&&p.collab)||visibleProjects().find(p=>p.collab);
  if(demoProject){
    activeProjectId=demoProject.id;
    detailOrigin={page:'projects',listTab:projectAccessRole(demoProject)?'mine':'shared'};
    history.replaceState({analysisResult:true,analysisDemoEntry:true,projectId:demoProject.id,detailOrigin:{...detailOrigin}},'');
  }
}
if(history.state?.analysisResult&&visibleProjects().some(p=>p.id===history.state.projectId)){
  activeProjectId=history.state.projectId;
  if(history.state.detailOrigin)detailOrigin={...history.state.detailOrigin};
  page='analysis-result';
}
render();
window.addEventListener('popstate',()=>{
  if(history.state?.analysisResult){
    const target=projects.find(p=>p.id===history.state.projectId);
    if(target&&visibleProjects().some(p=>p.id===target.id)){activeProjectId=target.id;if(history.state.detailOrigin)detailOrigin={...history.state.detailOrigin};page='analysis-result';render();}
  }else if(page==='analysis-result'){
    if(detailOrigin.analysisDirect)backToProjectOrigin();
    else{navigate('detail');main.querySelector('[data-show-result]')?.focus();}
  }
});
