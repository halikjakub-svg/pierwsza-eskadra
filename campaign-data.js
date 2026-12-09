'use strict';
// Reusable asset definitions. Historical dimensions and arcade balance are separate.
const aircraftCatalog={
  'albatros-bi':{name:'Albatros B.I',wingspanMeters:14.48,lengthMeters:8.56,art:'assets/albatros-topdown-v1.png',service:'Austria-Hungary',verification:'Generic B.I proportions; exact production-series details still need photographic checks'},
  'ilya-muromets':{name:'Sikorski Ilja Muromiec',wingspanMeters:29.8,lengthMeters:17.5,art:'assets/muromets-topdown-v1.png',service:'Imperial Russia',verification:'Generated plan view of the type; engine fit, glazing and markings are an artistic interpretation, and the San encounter is fictional'},
  'morane-l':{name:'Morane-Saulnier L',wingspanMeters:11.2,lengthMeters:6.88,art:'assets/morane-l-topdown-v1.png',service:'Imperial Russia',verification:'Historical type; particular Gorlice sortie and markings are an artistic interpretation'}
};
const battles=[{id:'gorlice-1915',date:'1915-05-02',player:'albatros-bi',boss:'morane-l',finale:'Wzgórze 357 / Góra Cmentarna',bossEntrySeconds:45,balance:{bossHealth:200,bombDamage:8,weakpointDamage:14,targetBossSeconds:[25,35]}},
  {id:'san-1915',date:'1915-06-03',player:'albatros-bi',boss:'ilya-muromets',finale:'San pod Przemyślem',bossEntrySeconds:45,balance:{bossHealth:320,bombDamage:10,weakpointDamage:14,targetBossSeconds:[35,50]}}];
let currentBattle=battles[0];
const aircraftPixelSpan=id=>66*aircraftCatalog[id].wingspanMeters/aircraftCatalog[currentBattle.player].wingspanMeters;
