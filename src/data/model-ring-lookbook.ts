import type { MotionEntry } from './interaction-components';

export const MODEL_RING_LOOKBOOK_PROMPT = `制作一个可嵌入容器的模特环形轮播与穿搭选购组件。纯 DOM、CSS 和 requestAnimationFrame 实现框架无关核心，不需要 Three.js、GSAP 或整站 iframe。
人物素材必须逐张单独生成，每次只生成一位完整模特的透明图，原生高度至少1600像素；统一俯拍视角与中性棚拍光线，保留头发、双手和完整双鞋。每张图独占画幅，禁止把多人拼在同一张图后切片，也不要靠低清插值放大或锐化补细节。默认示例和可下载代码包都要使用这些独立高清素材。
网页演示将高清图拆成独立缓存资源：当前款与打开的详情加载原生高清图，后排可先用每张独立生成图的缩略版本，选中时升级并保留已载入高清图。不要为满足首屏预算降低原图分辨率；可下载的独立演示与代码包仍完整包含九张高清素材。
默认1440×900浅灰工作室背景#ececec、纯黑文字、白色小票，字体为"Helvetica Neue",Helvetica,Arial,sans-serif，标题300字重、紧字距-.05em。品牌默认LEIBOX，可替换。顶部48px高，左右24px内边距；左侧12px时间和4条递增灰色信号条与NO SERVICE，居中24px品牌附小®，右侧电量与虚线圆角BAG(n)。不放大段说明、营销标语或二维码。
场景展示9个人物透明抠图，正面高角度俯拍全身、4:7比例，下方独立接地阴影。前方主角戴黑色耳机、灰绿色短袖叠白色长袖与深色宽裤；其余依次是橙夹克、红开衫、蓝运动夹克、米色毛衣、金属灰外套、黄卫衣、蓝衬衫和棕色Polo。用looks数组传入图片；图片只是数据，不依赖任何固定网址或现有文件。完整示例应可直接运行，缺少实拍图时提供内嵌SVG人物剪影作为可替换占位，保留透明背景、阴影、轮廓和前后层次；不要把普通矩形照片误当成抠图。九组标题依次为Do Not Disturb、Shuffle、Repeat One、Signal Lost、Off Grid、Static、Side A、Airplane Mode、Slow Hours。
人物节点以50% 100%为变换原点，固定在容器左下角。H为容器高度、W为宽度，人物基础高度M=max(200,round((H-B-18-136)/1.12))，桌面B=120，小于810px宽时B=168；宽=M*4/7。每张图支持foot偏移，图和热点一起向下平移foot*100%，阴影可独立传入。
环形投影：N为人物数量，p为连续位置，人物i的角度theta=wrap((i-p)*2π/N)到[-π,π]。桌面半径R=.44W、投影距离P=.8W；移动端R=.84W、P=1.1W。深度d=P/(P+R*(1-cos(theta)))，u=abs(theta)/(2π/N)，f=clamp(1-u,0,1)，缩放s=d*(1+(front-1)*f)，front桌面1.165、移动端1.12。横坐标x=W/2+sin(theta)*R*d；前方脚点yf=H-B-40，后方脚点yb=136+(H-136)*.06-40；y=yb+(yf-yb)*d+桌面H*.03*f。节点transform顺序translate3d(x,y-H,0) translateX(-50%) scale(s)。zIndex=round(1000*s)，blur在u<=1时1.8*u像素，否则min(1.8+2*(u-1),6.5)像素。离开容器的目标隐藏并禁用焦点。
位置跟随目标pTarget，用质量1、弹簧刚度95、阻尼2*sqrt(95)的临界阻尼弹簧。每帧dt最多.034秒，分3个子步积分；误差和速度都小于.0005时停止RAF。横向拖动超过8px且大于纵向位移1.2倍才捕获指针；纵向超过10px且占优时让出页面滚动。pTarget=start-dx/max(W*.3,桌面120或移动90)。保留最近6个位置/时间采样，释放时由速度投影160ms再取整，最多跨2项；手机以30px或.3px/ms阈值滑到相邻项。拖动后100ms内抑制误点击。横向滚轮累计超过45px切换一项并有520ms节流，竖向滚轮不截获。方向键左右循环、Home/End去首尾，Enter打开当前款。点击非当前人物先转到前面，点击当前人物打开详情。
默认每5000ms自动下一项；拖拽、点击、切换视图、打开面板后暂停，底部24px虚线圆按钮可以重新开启。离屏、文档隐藏、面板打开和系统减动效时停止自动播放。减动效立即定位，不能仍循环RAF。左下32px边距显示01 / 09和32px款名；底部中心三枚商品胶囊：48px圆缩略图、12px大写商品名和斜体价格，虚线边框、白底、悬停黑底白字。右下64px黑色加号圆按钮旁写SHOP THE LOOK。右侧垂直RING / GRID二段按钮，左侧垂直INDEX胶囊，距边24px且垂直居中。鼠标在场景内显示80px半透明虚线圆形DRAG指示，位于可打开人物上时变黑色VIEW，触摸屏隐藏。
GRID把同一批人物节点变形为3列网格，不重新挂载或交叉淡入两张截图。rows=ceil(N/3)，顶部t桌面80、手机72，底部留桌面96、手机104，cellH=(H-t-bottom)/rows，cellW=W/3。人物缩放=min(cellH-40,cellW*7/4*.92)/M；脚点y=t+cellH*(row+1)-32，x=cellW*(column+.5)；标题放脚点下面12px。transform持续1250ms、cubic-bezier(.7,0,.15,1)，按round(abs(theta)/π*4)分层，进网格每层320ms、回环形每层240ms延迟；blur持续800ms、cubic-bezier(.16,1,.3,1)。重复切换必须从当前插值帧反向，保留节点身份。网格标题900ms起每项错开50ms淡入；底部商品栏隐藏。网格人物各自可Tab聚焦，方向键上下跨3项。点击直接打开该款。
INDEX从左滑出宽min(560px,100%)白色索引面板，1秒cubic-bezier(.16,1,.3,1)，后方半透明遮罩。每行虚线上边、两位序号、40px款名、商品件数和合计；悬停标题右移8px并倾斜，当前款斜体。点击行关闭索引并转到对应人物。提供关闭按钮、Escape、焦点约束与关闭后焦点归还。
详情用同一人物位置的FLIP变换放大到左侧舞台，transform原点0 100%，950ms、cubic-bezier(.16,1,.3,1)；关闭时反向回原位置。左上64px处显示40px斜体大写款名，右侧48px虚线圆关闭按钮。图上按各商品hotspot百分比显示32px黑色编号点，600ms后每110ms错开弹入，900ms cubic-bezier(.34,1.56,.64,1)。悬停/聚焦显示白底虚线商品名和价格胶囊，靠右时翻到左边，不能出容器。点击热点定位小票对应商品并打开尺码。
右侧距边24px放336px宽白色小票，顶部从容器上边打印出来：1300ms steps(18,end)，延迟300ms；底缘用16px周期锯齿遮罩。顶部40px品牌和12pxDrop 01 · Studio collection，随后款名、虚线分割、三行商品。每行两位编号、商品名、价格、类别和ADD虚线按钮。点击ADD展开S/M/L/XL或鞋码40–45或One size，尺码选择黑底白字，再点击ADD TO BAG加入本地购物袋。加入后显示IN BAG，防止重复加入。底部SUBTOTAL、FULL LOOK −10%、40pxTOTAL、48px黑色ADD FULL LOOK TO BAG按钮、40px条形码和THANK YOU FOR LOGGING OFF。整套加入前必须提示未选择尺码的商品并展开选择，不能静默替用户选尺码。单件确认可以使用可见默认尺码。价格随数据与bundleDiscount变化，不向真实支付系统发送请求。购物袋允许查看、移除并发出onCartChange回调，由宿主完成业务。
小于810px使用容器断点：顶部64px、品牌居中、隐藏电量和NO SERVICE文字；侧按钮距边12px、宽32px；商品缩略40px并隐藏商品文字，底部距96px；款名16px、左下16px，右下加号56px。详情人物放上方，底部小票最大占46%高度、左右16px，隐藏小票大头和条形码，仅显示可滚动商品、总计与确认；确保尺码展开后能滚到确认。索引标题32px，元信息另起一行。布局根据组件容器宽高测量，不用整页宽度坐标，不锁宿主页面滚动。
API：looks数组每项id/name/image/thumbnail可选/shadow可选/foot可选/pieces；piece每项id/name/price/sizes，kind/image/hotspot可选。active和view可通过update设置；brand/tagline/dropName/receiptLine/currency/bundleDiscount/background/autoplay/autoplayInterval/height/reducedMotion可更新。onSelect返回款与索引，onViewChange返回ring或grid，onLookOpen返回款，onCartChange返回含lookId/lookName/piece/size的数组。空数组显示No looks yet，单项不自动轮播，更新数据移除失效购物项并保留仍存在的款式状态。所有文本用textContent，不把传入文字拼入可执行HTML。
实现ShadowRoot或等效实例级样式隔离；多个实例不共享状态、焦点、动画或购物袋。销毁释放所有RAF、计时器、监听器、ResizeObserver/IntersectionObserver和Web Animations动画。支持挂载/更新/销毁/重新挂载、快速反向、触摸、键盘、focus-visible、动态系统减动效。演示代码包含完整核心、CSS和默认数据，所选框架提供真实原生生命周期适配、完整文件集合及可直接运行的使用示例，不编造安装包。`;

export const MODEL_RING_LOOKBOOK_API = [
  {key:'looks',type:'readonly LookbookLook[]',defaultValue:'9 demo looks',en:'Replace model cutouts, shadows, product data and percentage hotspots. Empty and single-look collections are supported.',zh:'替换人物抠图、阴影、商品数据和百分比热点，支持空集合和单款。'},
  {key:'active',type:'number',defaultValue:'0',en:'Initial look index; update it to turn to another look by the shortest route.',zh:'初始款式索引，更新后沿最短方向转到对应款式。'},
  {key:'view',type:'"ring" | "grid"',defaultValue:'"ring"',en:'Switch the same model elements between the perspective ring and a three-column grid.',zh:'让同一批人物元素在透视环与三列网格间变形。'},
  {key:'brand / tagline',type:'string',defaultValue:'"LEIBOX" / "A little less screen time."',en:'Header and receipt brand, plus the accessible scene description.',zh:'页头与小票品牌，以及场景的无障碍描述。'},
  {key:'dropName / receiptLine',type:'string',defaultValue:'"Drop 01" / "Studio collection"',en:'Collection and store text printed on the receipt.',zh:'打印在小票顶部的系列和店铺文字。'},
  {key:'autoplay / autoplayInterval',type:'boolean / number',defaultValue:'true / 5000',en:'Automatic turns in milliseconds. User interaction pauses them; offscreen, hidden and reduced-motion scenes stay idle.',zh:'自动轮播和间隔毫秒数；用户操作后暂停，离屏、页面隐藏或减动效时停止。'},
  {key:'currency / bundleDiscount',type:'string / number',defaultValue:'"USD" / 0.1',en:'Currency code and full-look discount ratio from zero to one.',zh:'货币代码与整套折扣比例，折扣范围0到1。'},
  {key:'background',type:'string',defaultValue:'"#ececec"',en:'Studio background; uses the component container rather than the host page.',zh:'工作室背景色，仅影响组件容器。'},
  {key:'onSelect',type:'(look, index) => void',en:'Reports selection after a turn, drag, index choice or programmatic update.',zh:'转动、拖拽、索引选择或参数更新后返回选中款与索引。'},
  {key:'onViewChange / onLookOpen',type:'(view) => void / (look) => void',en:'Reports view changes and the look opened in the hotspot panel.',zh:'返回视图切换及热点详情打开的款式。'},
  {key:'onCartChange',type:'(items: readonly LookbookCartItem[]) => void',en:'Reports the local bag after add or remove. Connect this callback to your application; no checkout or orders are created.',zh:'本地购物袋增删后返回商品和尺码，由宿主接入业务；不创建支付或订单。'},
];

export const MODEL_RING_LOOKBOOK_ENTRY: MotionEntry = {
  slug:'model-ring-lookbook',href:'/docs/animations/model-ring-lookbook',name:'Model Ring Lookbook',category:'Gallery interaction',
  description:'Drag a perspective ring of model cutouts, morph it into a grid and open shoppable hotspots with a printing receipt.',
  keywords:'模特 人物 环形 轮播 拖拽 惯性 九宫格 穿搭 商品 热点 小票 购物袋 ring model lookbook carousel grid fashion offline filatov',
  preview:'/assets/components/model-ring-lookbook.png',sourceFile:'model-ring-lookbook.html',recreatedHtml:true,canvasWidth:1440,canvasHeight:900,responsive:true,viewportPlayback:true,
  instructions:'Drag horizontally or use arrow keys to turn the ring. Ring / Grid changes the layout; Index jumps to a look. Click the front model or + to explore product hotspots, choose sizes and add pieces to the local bag.',
  prompt:MODEL_RING_LOOKBOOK_PROMPT,
  referenceUrl:'https://filatov.design/customize?site=offline',referenceAuthor:'Filatov Design',referenceAuthorUrl:'https://filatov.design/',
  referenceNotes:'The linked customization page previews OFFLINE at demo.filatov.design/offline. Independently rebuilt with scoped DOM, perspective projection, a damped spring and CSS/WAAPI transitions. The editor, reference scripts and font files are not included.',
  referenceLicense:'The reference website is a design reference and does not grant a source-code or media license. LeiBox independently rebuilt the interaction, generated its own embedded demo portraits, and drew product thumbnails as inline SVG. No reference photos, scripts or font files are redistributed.',
  codeSource:'Independent framework-free DOM/CSS component with six native lifecycle adapters, local cart state and host callbacks.',
};
export const modelRingLookbookTranslations: Record<string,string> = {
  [MODEL_RING_LOOKBOOK_ENTRY.name]:'模特环形轮播',
  [MODEL_RING_LOOKBOOK_ENTRY.description]:'拖动带透视景深的人物环形轮播，变形为九宫格，并展开商品热点与打印式小票选购。',
  [MODEL_RING_LOOKBOOK_ENTRY.instructions!]:'横向拖动或用方向键转动；Ring / Grid 切换布局，Index 跳到指定款。点击前方人物或加号打开商品热点，选择尺码后加入本地购物袋。',
  ...Object.fromEntries(MODEL_RING_LOOKBOOK_API.map(({en,zh})=>[en,zh])),
};
