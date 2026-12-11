export const LIQUID_GLASS_THEME_PAGE = {
  slug: 'theme-toggle', group: 'components', name: 'GlassThemeToggle', title: {en:'Theme Toggle',tr:'Theme Toggle'},
  description: {en:'Turn the page between light and dark behind the original coloured glass band.',tr:''},
  hero: 'glass-theme-toggle-basic',
  blocks: [{type:'props',rows:[
    {name:'theme',type:'"light" | "dark"',default:undefined,description:{en:'The current theme supplied by your theme provider.',tr:''}},
    {name:'onThemeChange',type:'(theme: "light" | "dark") => void',default:undefined,description:{en:'Commit the next theme in your provider; called inside the view transition.',tr:''}},
    {name:'disabled',type:'boolean',default:'false',description:{en:'Disable the theme control.',tr:''}},
    {name:'aria-label',type:'string',default:'Switch to light/dark mode',description:{en:'Accessible name for the next theme action.',tr:''}},
    {name:'className',type:'string',default:'',description:{en:'Additional button classes; rendering and wave parameters stay unchanged.',tr:''}},
  ]}],
};

export const LIQUID_GLASS_THEME_REGISTRY = {
  name:'theme-toggle',title:'GlassThemeToggle',description:'The original Liquid Glass site theme transition, extracted as a controlled React component.',
  entries:['src/components/liquid-glass/glass-theme-toggle.tsx','src/lib/liquid-glass/theme-turn.ts','src/components/liquid-glass/glass-sweep.ts'],
};
