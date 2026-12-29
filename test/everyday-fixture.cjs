// Fixtures only. Never load a sample from the installed application.
module.exports=async function everydayKitchen(photos=[]){
  if(await DB.get('meta','household'))return;
  const locations=['Kitchen fridge','Basement fridge','Pantry','Freezer','Basement freezer','Basement pantry']
    .map((name,i)=>({id:['fridge','down','pantry','cold','deep','dry'][i],name,kind:name.split(' ').pop().toLowerCase()}));
  S.household={id:'household',locations,people:3,members:[{name:'Alex',emoji:'A'}],
    stores:[{id:'club',name:'Costco'},{id:'market',name:'ShopRite'},{id:'corner',name:'Corner Market'},{id:'todo',name:'Errands',kind:'list'}],
    allergies:[],dislikes:[],staples:[],aisleOrder:{}};
  S.cfg={autoPhotos:false,theme:'light',pantryView:'list',shopView:'list',lastShop:'club'};
  S.who=S.household.members[0];S.store='club';
  await saveHousehold();await saveCfg();
  // Name, photo, location, amount, days left, days since each confirmed trip.
  for(const [name,pic,loc,qty,days,ago,cat] of [
    ['Greek yogurt',15,'down',1,4,[1,8,14,22,31,40,51,63],'dairy-yogurt'],
    ['Whole milk',0,'fridge',1,3,[2,9,16,23,30,38,45],'dairy-milk'],
    ['Eggs',10,'fridge',7,17,[5,19,33,46,61,76],'eggs'],
    ['Strawberries',9,'fridge',1,1,[4,12,19,28,42],'produce-berry'],
    ['Avocados',1,'pantry',2,2,[4,19,29,40],'produce-avocado'],
    ['Frozen mango',3,'deep',2,89,[12,28,71],'frozen-veg'],
    ['Beef sticks',2,'pantry',6,45,[5,44,75],'other'],
    ['Shredded mozzarella',4,'fridge',1,8,[5,15,42],'dairy-cheese-hard'],
    ['Paper towels',5,null,0,0,[9,55],'other'],
    ['Pomegranate juice',6,'down',1,12,[7,19],'juice-drink'],
    ['Organic peanut butter',7,'pantry',1,110,[13,61],'nuts-seeds'],
    ['Bananas',8,'pantry',3,2,[1,12,25,60],'produce-banana'],
    ['Frozen blueberries',11,'cold',1,80,[16,41],'frozen-veg'],
    ['Olive oil',12,'pantry',1,87,[82,177],'oil-vinegar'],
    ['Gold potatoes',13,'dry',4,20,[14,31],'produce-root'],
    ['Chicken thighs',14,'cold',2,65,[8,21,53],'poultry-raw'],
    ['Oat milk',null,'down',1,5,[4],'dairy-milk'],
    ['Lactose-free milk',null,null,0,0,[230],'dairy-milk'],
    ['Pasta',null,'pantry',3,190,[42,63],'dry-pasta-rice'],
    ['Garlic',null,'pantry',2,16,[10],'produce-root']
  ]){
    const image=photos[pic]||null;
    let it;
    if(loc){
      it=await addItem({name,image,cat,qty,loc,unit:name==='Greek yogurt'?'tub':'',expires:today()+days*DAY});
      if(name==='Whole milk')await saveItem({...it,level:2});
      if(name==='Strawberries')await deplete(it);
    }
    for(const daysAgo of [...ago].reverse()){
      const store=pic===null?'market':daysAgo===14?'corner':'club',at=Date.now()-daysAgo*DAY;
      await recordCatalog({name,cat,image},{at,store,loc,trip:{id:store+'-'+daysAgo,store,at}});
    }
  }
  await addItem({name:'Frozen blueberries',cat:'frozen-veg',qty:2,loc:'deep',expires:today()+105*DAY,image:photos[11]});
  await addItem({name:'Garden tomatoes',cat:'produce-hardy',qty:4,loc:'pantry',expires:today()+3*DAY});
  await saveCatalog({id:'checked:sample',kind:'checked-list',store:'club',lines:['Coffee beans','Lemons','Granola','Pita bread','Black beans','Tortillas','Pears','Aluminum foil'],deleted:false});
  for(const name of ['Whole milk','Strawberries','Frozen mango'])await addToList(name,'1','club');
  await addToList('Bananas','','market');
  await addToList('Return library books','','todo');
  document.querySelector('.toast')?.remove();
}
