    const recipes = {
      energy:{
        title:"Sweet Potato Energy Bites",
        meta:"10 minutes · Approx. RM3.00 · Student friendly",
        ingredients:["1 small cooked sweet potato","3 tablespoons rolled oats","1 tablespoon peanut butter","A small amount of sesame seeds"],
        steps:["Mash the cooked sweet potato.","Mix in oats and peanut butter.","Shape into small bite-sized balls.","Roll lightly in sesame seeds and serve."]
      },
      wrap:{
        title:"Student Cold Wrap",
        meta:"8 minutes · Approx. RM4.50 · No cooking required",
        ingredients:["1 wholemeal wrap","1 boiled egg or sliced chicken","Lettuce and cucumber","1 tablespoon plain yoghurt"],
        steps:["Place the wrap on a clean plate.","Add lettuce, cucumber and protein.","Spread a small amount of yoghurt.","Roll tightly, slice and serve."]
      },
      oats:{
        title:"Banana Overnight Oats",
        meta:"5 minutes preparation · Approx. RM3.50",
        ingredients:["1/2 cup rolled oats","1/2 cup milk","1 banana","1 teaspoon chia seeds"],
        steps:["Add oats and milk into a container.","Mash in half of the banana.","Add chia seeds and mix.","Refrigerate overnight and top with the remaining banana in the morning."]
      }
    };

    let currentRecipe = null;
    const dayNames = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
    let tracker = JSON.parse(localStorage.getItem("nutrigoTracker") || "[true,true,true,true,true,false,false]");

    // Local login: no server, just a name kept in localStorage to personalise the app
    // and to time the 30-day Monthly Member badge.
    const studentNameKey="nutrigoStudentName";
    const firstLoginKey="nutrigoFirstLoginDate";
    function initLogin(){
      const name=localStorage.getItem(studentNameKey);
      if(!name){document.getElementById("loginModal").classList.add("open");return;}
      applyStudentName(name);
    }
    function submitLogin(){
      const name=document.getElementById("loginName").value.trim();
      if(!name){toast("Please enter your name to continue.");return;}
      localStorage.setItem(studentNameKey,name);
      if(!localStorage.getItem(firstLoginKey))localStorage.setItem(firstLoginKey,new Date().toISOString());
      applyStudentName(name);
      document.getElementById("loginModal").classList.remove("open");
      toast(`Welcome, ${name}!`);
    }
    function applyStudentName(name){
      const greet=document.getElementById("greetName");if(greet)greet.textContent=name;
      const navUser=document.getElementById("navUser"),navUserName=document.getElementById("navUserName");
      if(navUser&&navUserName){navUserName.textContent=name;navUser.style.display="inline-flex";}
      if(!localStorage.getItem("nutrigoCommunityName"))localStorage.setItem("nutrigoCommunityName",name);
      checkMonthlyBadge();
    }
    function openLoginToEdit(){
      document.getElementById("loginName").value=localStorage.getItem(studentNameKey)||"";
      document.getElementById("loginClose").style.display="block";
      document.getElementById("loginModal").classList.add("open");
    }
    function closeLoginModal(){document.getElementById("loginModal").classList.remove("open");}
    function checkMonthlyBadge(){
      const first=localStorage.getItem(firstLoginKey);if(!first)return;
      const days=Math.floor((Date.now()-new Date(first).getTime())/86400000);
      setBadgeUnlocked("badgeMonthly",days>=30,"Monthly Member","🗓️");
    }
    // Achievement posts: the first time a badge unlocks, celebrate it as a post in
    // the Community Hall feed (liked and rated just like a recipe post).
    const postedBadgesKey="nutrigoPostedBadgesV1";
    function setBadgeUnlocked(elId,unlocked,label,emoji){
      const el=document.getElementById(elId);if(!el)return;
      const wasUnlocked=el.classList.contains("unlocked");
      el.classList.toggle("unlocked",unlocked);
      if(unlocked&&!wasUnlocked)maybeUnlockAchievement(elId,label,emoji);
    }
    function maybeUnlockAchievement(badgeId,label,emoji){
      let posted=[];
      try{posted=JSON.parse(localStorage.getItem(postedBadgesKey))||[];}catch{}
      if(posted.includes(badgeId))return;
      posted.push(badgeId);localStorage.setItem(postedBadgesKey,JSON.stringify(posted));
      if(typeof communityPosts==="undefined")return;
      const name=localStorage.getItem(studentNameKey)||localStorage.getItem("nutrigoCommunityName")||"You";
      communityPosts.unshift({id:"achv-"+badgeId+"-"+Date.now(),type:"achievement",ownerId:communityOwnerId,author:name,badgeLabel:label,badgeEmoji:emoji||"🏅",likes:0,liked:false,createdAt:new Date().toISOString()});
      saveCommunityPosts();renderCommunity();toast(`🎉 Badge unlocked: ${label}`);
    }

    // Daily recommended breakfast: rotates through the built-in recipes so students
    // always see a fresh suggestion without needing an AI key.
    const recipeOrder=["energy","wrap","oats"];
    const recommendedRecipeId=recipeOrder[Math.floor(Date.now()/86400000)%recipeOrder.length];
    const recommendedIcons={energy:"🍠",wrap:"🌯",oats:"🥣"};
    const recommendedStats={energy:{cal:280,protein:"8g",cost:"RM3"},wrap:{cal:310,protein:"14g",cost:"RM4.50"},oats:{cal:260,protein:"9g",cost:"RM3.50"}};
    function renderRecommendation(){
      const r=recipes[recommendedRecipeId];if(!r)return;
      const icon=recommendedIcons[recommendedRecipeId]||"🍽️",stats=recommendedStats[recommendedRecipeId]||recommendedStats.energy;
      document.getElementById("recoIcon").textContent=icon;
      document.getElementById("recoTitle").textContent=r.title;
      document.getElementById("recoSub").textContent=r.meta.split(" · ")[0];
      document.getElementById("recoCal").textContent=stats.cal;
      document.getElementById("recoProtein").textContent=stats.protein;
      document.getElementById("recoCost").textContent=stats.cost;
      document.getElementById("trackerRecoIcon").textContent=icon;
      document.getElementById("trackerRecoTitle").textContent=r.title;
      document.getElementById("trackerRecoSub").textContent=r.steps[0];
      document.getElementById("trackerRecoTag").textContent=r.meta.split(" · ")[0].toUpperCase();
    }

    function renderTracker(){
      const wrap = document.getElementById("trackerDays");
      wrap.innerHTML = "";
      tracker.forEach((done,i)=>{
        const d=document.createElement("button");
        d.className="day"+(done?" done":"");
        d.innerHTML=`<span>${dayNames[i]}<br>${done?"✓":"+"}</span>`;
        d.onclick=()=>{tracker[i]=!tracker[i];saveTracker();};
        wrap.appendChild(d);
      });
      const count=tracker.filter(Boolean).length;
      document.getElementById("breakfastCount").textContent=count;
      document.getElementById("phoneStreak").textContent=count;
      document.getElementById("userPoints").textContent=(250+count*50)+" pts";
      setBadgeUnlocked("badge3",count>=3,"3-Day Streak","🔥");
      setBadgeUnlocked("badge7",count===7,"Perfect Week","🏆");
    }
    function saveTracker(){
      localStorage.setItem("nutrigoTracker",JSON.stringify(tracker));
      renderTracker();
      toast("Breakfast progress updated.");
    }
    function resetTracker(){
      tracker=[false,false,false,false,false,false,false];
      saveTracker();
    }

    function showRecipe(id){
      currentRecipe=id;
      const r=recipes[id];
      document.getElementById("recipeTitle").textContent=r.title;
      document.getElementById("recipeMeta").textContent=r.meta;
      document.getElementById("recipeIngredients").innerHTML=r.ingredients.map(x=>`<li>${x}</li>`).join("");
      document.getElementById("recipeSteps").innerHTML=r.steps.map(x=>`<li>${x}</li>`).join("");
      document.getElementById("recipeModal").classList.add("open");
    }
    function closeRecipe(){document.getElementById("recipeModal").classList.remove("open")}
    function logFromRecipe(){
      const idx=tracker.findIndex(x=>!x);
      if(idx>=0) tracker[idx]=true;
      saveTracker();closeRecipe();toast("Great choice — breakfast logged!");
    }

    function openSettings(){document.getElementById("settingsModal").classList.add("open")}
    function closeSettings(){document.getElementById("settingsModal").classList.remove("open")}
    function toggleKey(){
      const input=document.getElementById("apiKey");
      input.type=input.type==="password"?"text":"password";
    }
    function saveSettings(){
      const key=document.getElementById("apiKey").value.trim();
      const model=document.getElementById("modelName").value.trim()||"gpt-4.1-mini";
      localStorage.setItem("nutrigoModel",model);
      if(document.getElementById("rememberKey").checked && key){
        localStorage.setItem("nutrigoApiKey",key);
      } else {
        sessionStorage.setItem("nutrigoApiKey",key);
        localStorage.removeItem("nutrigoApiKey");
      }
      closeSettings();toast("AI settings saved.");
    }

    async function generateAIRecipe(){
      const key=sessionStorage.getItem("nutrigoApiKey")||localStorage.getItem("nutrigoApiKey")||document.getElementById("apiKey").value.trim();
      if(!key){openSettings();toast("Add your OpenAI API key first.");return;}
      const ingredients=document.getElementById("ingredients").value.trim();
      if(!ingredients){toast("Please enter at least one ingredient.");return;}
      const model=localStorage.getItem("nutrigoModel")||document.getElementById("modelName").value||"gpt-4.1-mini";
      const time=document.getElementById("time").value;
      const budget=document.getElementById("budget").value;
      const preference=document.getElementById("preference").value;
      const loading=document.getElementById("aiLoading");
      const output=document.getElementById("aiOutput");
      loading.style.display="flex";
      output.innerHTML='<span class="ai-placeholder">Thinking about a healthy, practical breakfast…</span>';

      const prompt=`Create one healthy breakfast recipe for a Malaysian secondary school student.
Available ingredients: ${ingredients}
Maximum preparation time: ${time}
Budget: ${budget}
Preference: ${preference}

Return concise plain text using exactly these headings:
RECIPE NAME
WHY IT IS HEALTHY
INGREDIENTS
STEPS
ESTIMATED COST
SAFETY NOTE

Keep it realistic, simple, age-appropriate and avoid claiming medical benefits.`;

      try{
        const res=await fetch("https://api.openai.com/v1/responses",{
          method:"POST",
          headers:{"Content-Type":"application/json","Authorization":`Bearer ${key}`},
          body:JSON.stringify({model,input:prompt})
        });
        const data=await res.json();
        if(!res.ok) throw new Error(data.error?.message||"OpenAI request failed.");
        const text=data.output_text || data.output?.flatMap(x=>x.content||[]).map(x=>x.text||"").join("\n") || "No recipe was returned.";
        output.textContent=text;
      }catch(err){
        output.textContent="Unable to generate a recipe.\n\n"+err.message+"\n\nCheck your API key, model name, billing access and browser network permissions.";
      }finally{
        loading.style.display="none";
      }
    }

    function toast(message){
      const t=document.getElementById("toast");
      t.textContent=message;t.classList.add("show");
      clearTimeout(window.toastTimer);
      window.toastTimer=setTimeout(()=>t.classList.remove("show"),2200);
    }

    document.querySelectorAll(".modal").forEach(m=>{
      if(m.id==="loginModal")return;
      m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("open")});
    });
    document.addEventListener("keydown",e=>{
      if(e.key==="Escape"){closeSettings();closeRecipe();}
    });


    let uploadedImageDataUrl = "";
    function getApiKey(){return sessionStorage.getItem("nutrigoApiKey")||localStorage.getItem("nutrigoApiKey")||document.getElementById("apiKey").value.trim();}
    function readImageFile(file){
      if(!file)return;
      if(!["image/jpeg","image/png","image/webp"].includes(file.type)){toast("Please upload a JPG, PNG or WEBP image.");return;}
      if(file.size>8*1024*1024){toast("Please use an image smaller than 8 MB.");return;}
      const reader=new FileReader();reader.onload=()=>{uploadedImageDataUrl=reader.result;const p=document.getElementById("foodPreview");p.src=uploadedImageDataUrl;p.style.display="block";document.getElementById("uploadPrompt").style.display="none";toast("Photo ready for AI analysis.");};reader.readAsDataURL(file);
    }
    document.getElementById("foodImageInput").addEventListener("change",e=>readImageFile(e.target.files[0]));
    const uploadZone=document.getElementById("uploadZone");
    ["dragenter","dragover"].forEach(n=>uploadZone.addEventListener(n,e=>{e.preventDefault();uploadZone.classList.add("drag")}));
    ["dragleave","drop"].forEach(n=>uploadZone.addEventListener(n,e=>{e.preventDefault();uploadZone.classList.remove("drag")}));
    uploadZone.addEventListener("drop",e=>readImageFile(e.dataTransfer.files[0]));
    async function callOpenAI(content,max_output_tokens=1400){
      const key=getApiKey();if(!key){openSettings();throw new Error("Add your OpenAI API key in AI Settings first.")}
      const model=localStorage.getItem("nutrigoModel")||document.getElementById("modelName").value||"gpt-4.1-mini";
      const response=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${key}`},body:JSON.stringify({model,input:[{role:"user",content}],max_output_tokens})});
      const data=await response.json();if(!response.ok)throw new Error(data.error?.message||"OpenAI request failed.");
      return data.output_text||data.output?.flatMap(i=>i.content||[]).map(p=>p.text||"").join("\n")||"";
    }
    async function analyzeFoodImage(){
      if(!uploadedImageDataUrl){toast("Upload a food photo first.");return;}
      const loading=document.getElementById("visionLoading");loading.style.display="flex";
      try{
        const raw=await callOpenAI([{type:"input_text",text:`Study this image as a food-ingredient assistant for a Malaysian secondary-school STEM project. Return ONLY valid JSON: {"ingredients":[{"name":"ingredient","visible_condition":"fresh|use soon|uncertain","confidence":"high|medium|low"}],"summary":"one short sentence","safety_note":"one short sentence"}. Identify only visibly supported food ingredients. Do not invent hidden ingredients or exact expiry dates.`},{type:"input_image",image_url:uploadedImageDataUrl}],900);
        const data=JSON.parse(raw.replace(/^```json\s*/i,"").replace(/```$/,"").trim());
        const names=(data.ingredients||[]).map(x=>x.name).filter(Boolean);document.getElementById("detectedIngredients").value=names.join(", ");
        document.getElementById("ingredientChips").innerHTML=(data.ingredients||[]).map(x=>`<span class="chip">${escapeHtml(x.name)} · ${escapeHtml(x.visible_condition||"uncertain")}</span>`).join("");
        document.getElementById("freshnessOutput").textContent=`${data.summary||"Ingredients identified."}\n\n${(data.ingredients||[]).map(x=>`• ${x.name}: ${x.visible_condition||"uncertain"} (${x.confidence||"unknown"} confidence)`).join("\n")}\n\nSafety: ${data.safety_note||"Check smell, packaging and expiry labels before eating."}`;
      }catch(error){document.getElementById("freshnessOutput").textContent="Image analysis failed.\n\n"+error.message+"\n\nYou may type the ingredients manually and continue."}finally{loading.style.display="none"}
    }
    async function generateChampionAnalysis(){
      const ingredients=document.getElementById("detectedIngredients").value.trim();if(!ingredients){toast("Identify or enter ingredients first.");return;}
      ["championRecipe","nutritionOutput","wasteOutput"].forEach(id=>document.getElementById(id).textContent="FoodieHub AI is preparing the complete analysis…");
      try{
        const raw=await callOpenAI([{type:"input_text",text:`You are FoodieHub AI for a Malaysian secondary-school STEM PBL project. Available ingredients: ${ingredients}. Return ONLY valid JSON with this structure: {"recipe":{"name":"","why_recommended":[""],"ingredients":[""],"steps":[""],"preparation_minutes":0,"estimated_cost_rm":0},"nutrition":{"healthy_score_out_of_10":0,"estimated_calories_kcal":0,"estimated_protein_g":0,"estimated_carbs_g":0,"estimated_fat_g":0,"estimated_fibre_g":0,"estimated_sugar_g":0,"key_vitamins_minerals":[""],"science_note":"","explanation":""},"food_waste":{"risk_percent":0,"use_first":[""],"reason":"","estimated_waste_reduction_percent":0,"storage_tip":""},"safety_note":""}. For nutrition, give a detailed, science-based breakdown suitable for a school biology audience: estimate all macronutrients (protein, carbohydrates, fat, fibre, sugar) in grams, list 2-4 key vitamins or minerals the meal likely provides with a one-phrase reason each, and give one short science_note explaining briefly why these nutrients matter for a growing student (e.g. protein for muscle repair, fibre for digestion). Use cautious educational estimates, no medical claims, no exact expiry inference, Malaysian Ringgit, affordable and halal-friendly by default.`}],1800);
        const data=JSON.parse(raw.replace(/^```json\s*/i,"").replace(/```$/,"").trim());const r=data.recipe||{},n=data.nutrition||{},w=data.food_waste||{};const score=Math.max(0,Math.min(10,Number(n.healthy_score_out_of_10)||0));
        document.getElementById("championRecipe").textContent=`${r.name||"AI Breakfast"}\n\nWhy recommended\n${(r.why_recommended||[]).map(x=>"✓ "+x).join("\n")}\n\nIngredients\n${(r.ingredients||[]).map(x=>"• "+x).join("\n")}\n\nSteps\n${(r.steps||[]).map((x,i)=>`${i+1}. ${x}`).join("\n")}\n\nPreparation time: ${r.preparation_minutes??"—"} minutes\nEstimated cost: RM${Number(r.estimated_cost_rm||0).toFixed(2)}\n\nSafety: ${data.safety_note||"Check labels, allergens and freshness before eating."}`;
        document.getElementById("healthScore").textContent=score.toFixed(1);document.getElementById("healthScoreRing").style.setProperty("--score",score);
        document.getElementById("nutritionOutput").textContent=`Estimated calories: ${n.estimated_calories_kcal??"—"} kcal\nProtein: ${n.estimated_protein_g??"—"} g\nCarbohydrates: ${n.estimated_carbs_g??"—"} g\nFat: ${n.estimated_fat_g??"—"} g\nFibre: ${n.estimated_fibre_g??"—"} g\nSugar: ${n.estimated_sugar_g??"—"} g\n\nKey vitamins & minerals: ${(n.key_vitamins_minerals||[]).join(", ")||"—"}\n\nWhy it matters: ${n.science_note||""}\n\n${n.explanation||""}`;
        document.getElementById("wasteOutput").textContent=`Food-waste risk: ${w.risk_percent??"—"}%\n\nUse first\n${(w.use_first||[]).map(x=>"• "+x).join("\n")}\n\nWhy: ${w.reason||"Use ingredients showing signs of ripeness first."}\n\nEstimated waste reduction: ${w.estimated_waste_reduction_percent??"—"}%\nStorage tip: ${w.storage_tip||"Store correctly and check labels."}\n\nNote: Percentages are AI-generated educational estimates.`;
      }catch(error){document.getElementById("championRecipe").textContent="Unable to generate the complete plan.\n\n"+error.message;document.getElementById("nutritionOutput").textContent="No nutrition estimate available.";document.getElementById("wasteOutput").textContent="No food-waste estimate available."}
    }
    function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));}

    // Calorie calculator: a local lookup table so it works instantly with no AI key.
    // Unrecognised foods fall back to a clearly-labelled generic estimate.
    const calorieLogKey="nutrigoCalorieLogV1";
    let calorieLog=(()=>{try{const saved=JSON.parse(localStorage.getItem(calorieLogKey));return Array.isArray(saved)?saved:[];}catch{return [];}})();
    const calorieLookup={
      "boiled egg":78,"fried egg":90,"egg":78,"banana":105,"bread":80,"toast":80,"milk":103,"oats":150,
      "rice":205,"chicken":165,"peanut butter":95,"yoghurt":100,"yogurt":100,"sweet potato":112,"cucumber":8,
      "apple":95,"cereal":110,"honey":64,"chia seeds":60,"wrap":120,"lettuce":5,"tomato":22,"cheese":110,
      "sausage":150,"noodles":190,"bun":150,"jam":56
    };
    function estimateCalorie(name){
      const key=name.trim().toLowerCase();
      const match=Object.keys(calorieLookup).find(k=>key.includes(k));
      return match?calorieLookup[match]:150; // generic estimate when the food is not in the table
    }
    function renderCalorieList(){
      const list=document.getElementById("calorieList");if(!list)return;
      list.innerHTML=calorieLog.length?calorieLog.map((item,i)=>`<div class="calorie-item"><span>${escapeHtml(item.name)} × ${item.servings}</span><span>${Math.round(item.kcal*item.servings)} kcal</span><button onclick="removeCalorieItem(${i})" title="Remove">✕</button></div>`).join(""):'<div class="tiny">No food added yet.</div>';
      const total=calorieLog.reduce((sum,item)=>sum+item.kcal*item.servings,0);
      document.getElementById("calorieTotal").textContent=`Total: ${Math.round(total)} kcal`;
    }
    function saveCalorieLog(){localStorage.setItem(calorieLogKey,JSON.stringify(calorieLog));renderCalorieList();}
    function addCalorieItem(){
      const nameInput=document.getElementById("calorieFood"),name=nameInput.value.trim();
      const servings=Math.max(0.5,Number(document.getElementById("calorieServings").value)||1);
      if(!name){toast("Enter a food name first.");return;}
      const kcal=estimateCalorie(name);
      calorieLog.push({name,servings,kcal});saveCalorieLog();
      nameInput.value="";document.getElementById("calorieServings").value="1";
      toast(`Added ${name} — about ${Math.round(kcal*servings)} kcal (estimate).`);
    }
    function removeCalorieItem(i){calorieLog.splice(i,1);saveCalorieLog();}
    function clearCalorieLog(){calorieLog=[];saveCalorieLog();toast("Calorie list cleared.");}
    async function estimateCaloriesFromScan(){
      const ingredients=document.getElementById("detectedIngredients").value.trim();
      if(!ingredients){toast("Scan a food photo in AI Ingredient Vision first, or add foods manually below.");return;}
      if(!getApiKey()){toast("Add your OpenAI API key in AI Settings to use AI calorie estimates.");return;}
      toast("AI is estimating calories from your scanned ingredients…");
      try{
        const raw=await callOpenAI([{type:"input_text",text:`For a Malaysian secondary-school student's breakfast, estimate calories for each of these foods, one typical serving each: ${ingredients}. Return ONLY valid JSON: {"items":[{"name":"","servings":1,"kcal":0}]}. Use realistic educational estimates.`}],500);
        const data=JSON.parse(raw.replace(/^```json\s*/i,"").replace(/```$/,"").trim());
        const items=Array.isArray(data.items)?data.items:[];
        if(!items.length){toast("AI could not estimate calories for these ingredients.");return;}
        items.forEach(item=>{if(item.name)calorieLog.push({name:item.name,servings:Number(item.servings)||1,kcal:Number(item.kcal)||150});});
        saveCalorieLog();toast(`Added ${items.length} food item(s) from your AI scan.`);
      }catch(error){toast("AI calorie estimate failed: "+error.message);}
    }

    // Top 10 most-liked community recipes, plus the Championship Recipe badge for
    // whichever student currently holds the #1 spot on this device.
    function renderTopRecipes(){
      const list=document.getElementById("topRecipesList");if(!list)return;
      const sorted=[...communityPosts].sort((a,b)=>(Number(b.likes)||0)-(Number(a.likes)||0)).slice(0,10);
      list.innerHTML=sorted.length?sorted.map((post,i)=>`<div class="top-recipe-row"><span class="rank${i===0?" gold":""}">#${i+1}</span><span>${escapeHtml(post.title)} <span class="tiny">by ${escapeHtml(post.author)}</span></span><span>${Number(post.likes)||0} ♥</span></div>`).join(""):'<div class="tiny">No shared recipes yet — be the first!</div>';
      const champion=sorted[0];
      document.getElementById("badgeChampion")&&setBadgeUnlocked("badgeChampion",!!champion&&champion.ownerId===communityOwnerId&&(Number(champion.likes)||0)>0,"Championship Recipe","🏆");
    }

    // Live camera: GitHub Pages supports this because it is served over HTTPS.
    let cameraStream=null;
    async function startCamera(){
      if(!navigator.mediaDevices?.getUserMedia){toast("Live camera is not supported in this browser.");return;}
      try{
        cameraStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
        document.getElementById("cameraVideo").srcObject=cameraStream;
        document.getElementById("cameraBox").classList.add("open");
      }catch(error){toast(error.name==="NotAllowedError"?"Camera permission was not allowed.":"Unable to open the camera.");}
    }
    function stopCamera(){
      if(cameraStream)cameraStream.getTracks().forEach(track=>track.stop());
      cameraStream=null;document.getElementById("cameraVideo").srcObject=null;document.getElementById("cameraBox").classList.remove("open");
    }
    function takeCameraPhoto(){
      const video=document.getElementById("cameraVideo");
      if(!video.videoWidth){toast("Camera is still starting. Please try again.");return;}
      const canvas=document.createElement("canvas"),max=1280,scale=Math.min(1,max/video.videoWidth);
      canvas.width=Math.round(video.videoWidth*scale);canvas.height=Math.round(video.videoHeight*scale);
      canvas.getContext("2d").drawImage(video,0,0,canvas.width,canvas.height);
      uploadedImageDataUrl=canvas.toDataURL("image/jpeg",.82);
      const preview=document.getElementById("foodPreview");preview.src=uploadedImageDataUrl;preview.style.display="block";
      document.getElementById("uploadPrompt").style.display="none";stopCamera();toast("Photo captured. You can start AI Scan now.");
    }

    // Community demonstration. All posts, likes and comments live in this browser only.
    const communityStorageKey="nutrigoCommunityV1";
    const ownerStorageKey="nutrigoCommunityOwnerV1";
    const communityOwnerId=localStorage.getItem(ownerStorageKey)||("owner-"+(crypto.randomUUID?.()||Date.now()+"-"+Math.random().toString(16).slice(2)));
    localStorage.setItem(ownerStorageKey,communityOwnerId);
    const defaultCommunityPosts=[
      {id:"seed-a",ownerId:"student-aina",author:"Aina",title:"Tropical Overnight Oats",description:"Oats, banana and dragon fruit prepared the night before for a colourful school breakfast.",emoji:"🥣",likes:12,liked:false,calories:300,price:"RM3-5",ratings:[5,4,5,4],createdAt:"2026-08-01T08:30:00.000Z",comments:[{author:"Jayden",text:"The dragon fruit colour looks amazing!"}]},
      {id:"seed-j",ownerId:"student-jayden",author:"Jayden",title:"Crunchy Egg Cucumber Wrap",description:"A fast wholemeal wrap with egg, cucumber and yoghurt. Ready before the school bus arrives.",emoji:"🌯",likes:9,liked:false,calories:280,price:"RM4-6",ratings:[4,4,3],createdAt:"2026-08-02T07:15:00.000Z",comments:[{author:"Mei Xin",text:"I want to try this tomorrow."}]},
      {id:"seed-m",ownerId:"student-meixin",author:"Mei Xin",title:"Banana Energy Toast",description:"Wholemeal toast topped with banana, peanut butter and a little sesame for busy mornings.",emoji:"🍌",likes:15,liked:false,calories:260,price:"RM3",ratings:[5,5,4,5,4],createdAt:"2026-08-03T06:50:00.000Z",comments:[]}
    ];
    let communityPosts=loadCommunityPosts();
    let pendingCommunityImage="";

    // Comment moderation: a fast offline keyword filter (always on) plus an optional
    // AI classifier (used only when an OpenAI key is configured). Everything persists
    // in localStorage so it keeps working after a refresh and with no backend.
    const bannedWordsKey="nutrigoBannedWordsV1";
    const blockedCountKey="nutrigoBlockedCommentsV1";
    const defaultBannedWords=[
      "stupid","idiot","dumb","hate you","hate this","disgusting","gross","ugly","trash","garbage",
      "worst","sucks","suck","pathetic","loser","shut up","kill yourself","nonsense","yuck","awful",
      "bad","terrible","horrible","nasty","lame","boring","fake","waste","meh","ew","crap","rubbish",
      "笨","蠢","白痴","智障","垃圾","难吃","恶心","丑","废物","滚","去死","讨厌死了","烂","无聊死了",
      "不好","难看","无聊","浪费",
      // Common Hokkien / Cantonese vulgar slang used in Malaysia & Singapore
      "sohai","lanjiao","lan jiao","lancialar","kanina","kanasai","chee bye","cheebye","cb","diao","siao",
      "knn","ccb","puki","pukimak","babi","bodoh","sial","bangang","anjing","gila babi","tolol","goblok"
    ];
    function getBannedWords(){
      let saved=[];
      try{const parsed=JSON.parse(localStorage.getItem(bannedWordsKey));if(Array.isArray(parsed))saved=parsed;}catch{}
      const merged=Array.from(new Set([...defaultBannedWords,...saved]));
      localStorage.setItem(bannedWordsKey,JSON.stringify(merged));
      return merged;
    }
    function normalizeForModeration(text){
      return String(text).toLowerCase()
        .replace(/[^a-z0-9\u4e00-\u9fff]/g,"")            // drop spaces, punctuation, emoji
        .replace(/0/g,"o").replace(/1/g,"i").replace(/3/g,"e")
        .replace(/4/g,"a").replace(/5/g,"s").replace(/7/g,"t")
        .replace(/\$/g,"s").replace(/@/g,"a")               // common leetspeak substitutions
        .replace(/(.)\1+/g,"$1");                           // "baaaad" / "diiisgusting" -> single letters
    }
    function localModerationFlag(text){
      const lower=String(text).toLowerCase();
      const normalized=normalizeForModeration(text);
      return getBannedWords().some(word=>{
        const w=word.toLowerCase();
        return lower.includes(w)||normalized.includes(normalizeForModeration(w));
      });
    }
    async function aiModerationFlag(text){
      if(!getApiKey())return null; // no key configured: skip AI check, local filter still applies
      try{
        const raw=await callOpenAI(`You moderate comments on a school breakfast-sharing app for students. Mark a comment UNSAFE if it is unkind, insulting, discouraging, sarcastic, dismissive, or negative in any way toward the person who shared the recipe or their food — including short one-word put-downs like "bad" or "gross". Only mark SAFE if the comment is neutral or kind. Reply with exactly one word, SAFE or UNSAFE, and nothing else.\n\nComment: """${text.replace(/"/g,"'")}"""`,5);
        return /unsafe/i.test(raw.trim());
      }catch{return null;} // fail open on API errors so the local filter is still the safety net
    }
    function incrementBlockedCount(){
      const n=(parseInt(localStorage.getItem(blockedCountKey),10)||0)+1;
      localStorage.setItem(blockedCountKey,String(n));updateModBadge();
    }
    function updateModBadge(){
      const n=parseInt(localStorage.getItem(blockedCountKey),10)||0;
      const badge=document.getElementById("modBadge");if(!badge)return;
      document.getElementById("modBlockedCount").textContent=n;
      badge.style.display=n>0?"flex":"none";
    }
    function showCommentWarning(id,message){
      const warn=document.getElementById("comment-warning-"+id);if(!warn)return;
      warn.textContent="🛡️ "+message;warn.classList.add("show");
    }
    function hideCommentWarning(id){document.getElementById("comment-warning-"+id)?.classList.remove("show");}
    function setCommentChecking(id,on){
      document.getElementById("comment-checking-"+id)?.classList.toggle("show",!!on);
      const input=document.getElementById("comment-"+id),btn=document.getElementById("comment-btn-"+id);
      if(input)input.disabled=!!on;if(btn)btn.disabled=!!on;
    }
    function loadCommunityPosts(){
      try{const saved=JSON.parse(localStorage.getItem(communityStorageKey));return Array.isArray(saved)?saved:defaultCommunityPosts;}catch{return defaultCommunityPosts;}
    }
    function saveCommunityPosts(){
      try{localStorage.setItem(communityStorageKey,JSON.stringify(communityPosts));return true;}
      catch(error){toast("Browser storage is full. Try a smaller recipe photo.");return false;}
    }
    const ratedPostsKey="nutrigoRatedPostsV1";
    function getMyRatings(){try{return JSON.parse(localStorage.getItem(ratedPostsKey))||{};}catch{return {};}}
    function averageRating(post){
      const ratings=Array.isArray(post.ratings)?post.ratings:[];
      return ratings.length?ratings.reduce((a,b)=>a+b,0)/ratings.length:null;
    }
    function rateCommunityPost(id,stars){
      const post=communityPosts.find(p=>p.id===id);if(!post)return;
      if(!Array.isArray(post.ratings))post.ratings=[];
      const mine=getMyRatings(),prev=mine[id];
      if(prev!=null){const idx=post.ratings.indexOf(prev);if(idx>=0)post.ratings.splice(idx,1);}
      post.ratings.push(stars);mine[id]=stars;localStorage.setItem(ratedPostsKey,JSON.stringify(mine));
      saveCommunityPosts();renderCommunity();toast(`You rated this ${stars}★`);
    }
    function renderStars(post){
      const mine=getMyRatings()[post.id]||0,avg=averageRating(post);
      const stars=[1,2,3,4,5].map(n=>`<button class="${n<=mine?"filled":""}" onclick="rateCommunityPost('${post.id}',${n})" title="Rate ${n} star${n>1?"s":""}">★</button>`).join("");
      const summary=avg?`<span class="star-summary">${avg.toFixed(1)} (${post.ratings.length})</span>`:'<span class="star-summary">No ratings yet</span>';
      return `<div class="star-rating">${stars}${summary}</div>`;
    }
    function renderAchievementCard(post){
      return `<article class="community-card achievement-card"><div class="community-body"><div class="community-author"><span class="achievement-badge-icon">${post.badgeEmoji||"🏅"}</span><span><b>${escapeHtml(post.author)}</b> unlocked a badge!</span></div><h3>${post.badgeEmoji||"🏅"} ${escapeHtml(post.badgeLabel||"Achievement")}</h3><p>Earned the <b>${escapeHtml(post.badgeLabel||"")}</b> badge on FoodieHub.</p><div class="community-actions"><button class="btn btn-soft ${post.liked?"like-active":""}" onclick="toggleCommunityLike('${post.id}')">${post.liked?"♥":"♡"} ${Number(post.likes)||0} Like${Number(post.likes)===1?"":"s"}</button></div></div></article>`;
    }
    function renderCommunity(){
      const grid=document.getElementById("communityGrid");
      document.getElementById("communityCount").textContent=`${communityPosts.length} shared recipe${communityPosts.length===1?"":"s"}`;
      if(!communityPosts.length){grid.innerHTML='<div class="empty-community">No recipes yet. Be the first student to share one.</div>';return;}
      grid.innerHTML=communityPosts.map(post=>{
        if(post.type==="achievement")return renderAchievementCard(post);
        const comments=Array.isArray(post.comments)?post.comments:[];
        const media=post.image?`<img class="community-photo" src="${post.image}" alt="${escapeHtml(post.title)}">`:`<div class="community-photo-placeholder">${escapeHtml(post.emoji||"🍽️")}</div>`;
        const metaBits=[];if(post.calories)metaBits.push(`${Math.round(Number(post.calories))} cal`);if(post.price)metaBits.push(escapeHtml(post.price));
        const metaRow=`<div class="card-meta-row">${renderStars(post)}${metaBits.length?`<span>${metaBits.join(" · ")}</span>`:""}</div>`;
        return `<article class="community-card">${media}<div class="community-body"><div class="community-author"><span class="community-avatar">👤</span><span>Shared by <b>${escapeHtml(post.author)}</b></span></div><h3>${escapeHtml(post.title)}</h3><p>${escapeHtml(post.description)}</p>${metaRow}<div class="community-actions"><button class="btn btn-soft ${post.liked?"like-active":""}" onclick="toggleCommunityLike('${post.id}')">${post.liked?"♥":"♡"} ${Number(post.likes)||0} Like${Number(post.likes)===1?"":"s"}</button><button class="btn btn-soft" onclick="focusCommunityComment('${post.id}')">💬 ${comments.length} Comment${comments.length===1?"":"s"}</button>${post.ownerId===communityOwnerId?`<button class="btn btn-soft" onclick="deleteCommunityRecipe('${post.id}')">Delete</button>`:""}</div><div class="comments">${comments.length?comments.map(c=>`<div class="comment"><b>${escapeHtml(c.author)}</b>${escapeHtml(c.text)}</div>`).join(""):'<div class="tiny">No comments yet. Start the conversation.</div>'}</div><div class="comment-form"><input id="comment-${post.id}" maxlength="160" placeholder="Write a kind comment…" oninput="hideCommentWarning('${post.id}')" onkeydown="if(event.key==='Enter')addCommunityComment('${post.id}')"><button id="comment-btn-${post.id}" class="btn btn-primary" onclick="addCommunityComment('${post.id}')">Post</button><div class="comment-checking" id="comment-checking-${post.id}"><span class="spinner" style="width:13px;height:13px"></span>AI is checking this comment…</div><div class="comment-warning" id="comment-warning-${post.id}"></div></div></div></article>`;
      }).join("");
      renderTopRecipes();
    }
    function toggleCommunityLike(id){
      const post=communityPosts.find(p=>p.id===id);if(!post)return;
      post.liked=!post.liked;post.likes=Math.max(0,(Number(post.likes)||0)+(post.liked?1:-1));saveCommunityPosts();renderCommunity();
    }
    function focusCommunityComment(id){document.getElementById("comment-"+id)?.focus();}
    async function addCommunityComment(id){
      const input=document.getElementById("comment-"+id),text=input?.value.trim();if(!text){toast("Write a comment first.");return;}
      const post=communityPosts.find(p=>p.id===id);if(!post)return;
      hideCommentWarning(id);

      if(localModerationFlag(text)){
        incrementBlockedCount();
        showCommentWarning(id,"This looks unkind. Please rewrite your comment to keep FoodieHub friendly.");
        return;
      }

      setCommentChecking(id,true);
      const aiFlagged=await aiModerationFlag(text);
      setCommentChecking(id,false);
      if(aiFlagged===true){
        incrementBlockedCount();
        showCommentWarning(id,"Our AI moderator flagged this as unkind. Please try a kinder comment.");
        return;
      }

      const author=localStorage.getItem("nutrigoCommunityName")||"Guest";(post.comments||(post.comments=[])).push({author,text});
      saveCommunityPosts();renderCommunity();toast(aiFlagged===false?"Comment approved by AI and posted.":"Comment posted on this device.");
    }
    function openCommunityForm(){
      document.getElementById("communityName").value=localStorage.getItem("nutrigoCommunityName")||"";
      document.getElementById("communityModal").classList.add("open");
    }
    function closeCommunityForm(){document.getElementById("communityModal").classList.remove("open");}
    function resizeCommunityImage(file){
      return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>{const image=new Image();image.onerror=reject;image.onload=()=>{const max=1000,scale=Math.min(1,max/image.width,max/image.height),canvas=document.createElement("canvas");canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL("image/jpeg",.72));};image.src=reader.result;};reader.readAsDataURL(file);});
    }
    document.getElementById("communityImage").addEventListener("change",async event=>{
      const file=event.target.files[0];if(!file)return;
      if(!["image/jpeg","image/png","image/webp"].includes(file.type)){toast("Please choose a JPG, PNG or WEBP image.");return;}
      try{pendingCommunityImage=await resizeCommunityImage(file);const preview=document.getElementById("communityImagePreview");preview.src=pendingCommunityImage;preview.style.display="block";}catch{toast("Unable to read this image.");}
    });
    function addCommunityRecipe(){
      const author=document.getElementById("communityName").value.trim(),title=document.getElementById("communityTitle").value.trim(),description=document.getElementById("communityDescription").value.trim();
      const calories=document.getElementById("communityCalories").value.trim(),price=document.getElementById("communityPrice").value.trim();
      if(!author||!title||!description){toast("Please complete your name, recipe name and description.");return;}
      const post={id:"post-"+(crypto.randomUUID?.()||Date.now()),ownerId:communityOwnerId,author,title,description,calories:calories?Number(calories):null,price:price||"",image:pendingCommunityImage,emoji:"🍽️",likes:0,liked:false,ratings:[],createdAt:new Date().toISOString(),comments:[]};
      communityPosts.unshift(post);if(!saveCommunityPosts()){communityPosts.shift();return;}
      localStorage.setItem("nutrigoCommunityName",author);["communityTitle","communityDescription","communityCalories","communityPrice"].forEach(id=>document.getElementById(id).value="");document.getElementById("communityImage").value="";document.getElementById("communityImagePreview").style.display="none";pendingCommunityImage="";
      closeCommunityForm();renderCommunity();toast("Recipe shared in the local community!");
    }
    function deleteCommunityRecipe(id){
      const post=communityPosts.find(p=>p.id===id);if(!post||post.ownerId!==communityOwnerId){toast("Only the uploader can delete this recipe.");return;}
      if(!confirm(`Delete “${post.title}”?`))return;communityPosts=communityPosts.filter(p=>p.id!==id);saveCommunityPosts();renderCommunity();toast("Recipe deleted.");
    }

    function scrollToPanel(id){
      document.getElementById(id)?.scrollIntoView({behavior:"smooth",block:"start"});
      document.querySelectorAll(".quick-nav-item").forEach(b=>b.classList.remove("active"));
      if(typeof event!=="undefined")event.currentTarget?.classList.add("active");
    }
    function openMyProfile(){
      const name=localStorage.getItem(studentNameKey)||localStorage.getItem("nutrigoCommunityName")||"Guest";
      document.getElementById("profileName").textContent=name;
      const badgeDefs=[
        ["🌟 Morning Starter",true],
        ["🔥 3-Day Streak",!!document.getElementById("badge3")?.classList.contains("unlocked")],
        ["🏆 Perfect Week",!!document.getElementById("badge7")?.classList.contains("unlocked")],
        ["🗓️ Monthly Member",!!document.getElementById("badgeMonthly")?.classList.contains("unlocked")],
        ["🏆 Championship Recipe",!!document.getElementById("badgeChampion")?.classList.contains("unlocked")]
      ];
      document.getElementById("profileBadges").innerHTML=badgeDefs.map(([label,unlocked])=>`<span class="badge${unlocked?" unlocked":""}">${label}</span>`).join("");
      const myPosts=communityPosts.filter(p=>p.ownerId===communityOwnerId&&p.type!=="achievement");
      const totalLikes=myPosts.reduce((sum,p)=>sum+(Number(p.likes)||0),0);
      const streak=tracker.filter(Boolean).length;
      document.getElementById("profileStats").innerHTML=`<div class="profile-stat-row"><span>Breakfasts logged this week</span><b>${streak} / 7</b></div><div class="profile-stat-row"><span>Recipes shared</span><b>${myPosts.length}</b></div><div class="profile-stat-row"><span>Total likes received</span><b>${totalLikes}</b></div>`;
      document.getElementById("profileModal").classList.add("open");
    }
    function closeMyProfile(){document.getElementById("profileModal").classList.remove("open");}

    const remembered=localStorage.getItem("nutrigoApiKey");
    if(remembered){document.getElementById("apiKey").value=remembered;document.getElementById("rememberKey").checked=true}
    document.getElementById("modelName").value=localStorage.getItem("nutrigoModel")||"gpt-4.1-mini";
    renderTracker();
    renderCommunity();
    updateModBadge();
    renderRecommendation();
    renderCalorieList();
    initLogin();
    window.addEventListener("beforeunload",stopCamera);
    const buildTag=document.getElementById("buildTag");if(buildTag)buildTag.textContent="build 2026-08-03-mod3";
    console.log("FoodieHub script build 2026-08-03-mod3 loaded. If comment blocking still seems off, hard-refresh (Ctrl/Cmd+Shift+R) to clear cache.");
