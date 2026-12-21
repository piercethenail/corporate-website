/* Appointment planner: local, illustrative schedule; no live reservations. */
(function () {
    "use strict";
    var ZONE = "Asia/Kuala_Lumpur";
    var formatter = new Intl.DateTimeFormat("en-GB", {timeZone: ZONE, year:"numeric", month:"2-digit", day:"2-digit", hour:"2-digit", minute:"2-digit", hourCycle:"h23"});
    var dateFormat = new Intl.DateTimeFormat("en-GB", {timeZone:"UTC", weekday:"short", day:"numeric", month:"short", year:"numeric"});
    var longDate = new Intl.DateTimeFormat("en-GB", {timeZone:"UTC", weekday:"long", day:"numeric", month:"long", year:"numeric"});
    var monthDay = new Intl.DateTimeFormat("en-GB", {timeZone:"UTC", day:"numeric", month:"short"});
    function pad(n) { return String(n).padStart(2, "0"); }
    function key(date) { return date.getUTCFullYear()+"-"+pad(date.getUTCMonth()+1)+"-"+pad(date.getUTCDate()); }
    function parse(value) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) { return null; }
        var date = new Date(value+"T00:00:00Z");
        return Number.isNaN(date.getTime()) || key(date)!==value ? null : date;
    }
    function add(date, days) { var next=new Date(date.getTime()); next.setUTCDate(next.getUTCDate()+days); return next; }
    function monday(date) { return add(date, -((date.getUTCDay()+6)%7)); }
    function clock(now) {
        var parts = {};
        formatter.formatToParts(now || new Date()).forEach(function (part) { if (part.type!=="literal") { parts[part.type]=part.value; } });
        return {day:parse(parts.year+"-"+parts.month+"-"+parts.day), minute:Number(parts.hour)%24*60+Number(parts.minute)};
    }
    // Original page's sample schedule. Each button is a proposed starting time within a window.
    function windows(date) {
        return date.getUTCDay()===0 ? [[11,12,13],[15,16,17],[]] : [[10,11,12],[14,15,16],[18]];
    }
    function canRequest(date,hour,now) {
        return date.getTime()>now.day.getTime() || (date.getTime()===now.day.getTime() && hour*60>now.minute);
    }
    function nextDay(now) {
        return windows(now.day).some(function(group){return group.some(function(hour){return canRequest(now.day,hour,now);});}) ? now.day : add(now.day,1);
    }
    function timeText(hour) { return (hour%12||12)+":00 "+(hour>=12?"PM":"AM"); }
    var period = ["Morning","Afternoon","Evening"];
    var periodValues = ["morning","afternoon","evening"];
    function rangeLabel(first) { var last=add(first,6); return monthDay.format(first)+(first.getUTCFullYear()!==last.getUTCFullYear()?" "+first.getUTCFullYear():"")+" – "+monthDay.format(last)+" "+last.getUTCFullYear(); }
    // Export only the pure date utilities when running the test file with Node.
    if (typeof module !== "undefined" && module.exports) {
        module.exports = {key:key,parse:parse,add:add,monday:monday,clock:clock,windows:windows,canRequest:canRequest,nextDay:nextDay,rangeLabel:rangeLabel,timeText:timeText};
    }
    if (typeof document==="undefined") { return; }
    document.addEventListener("DOMContentLoaded", function () {
        if (!document.body.classList.contains("slots-page")) { return; }
        // Original logo if available; text branding if a group asset is absent.
        document.querySelectorAll(".slots-logo").forEach(function (img) {
            var fallback=img.previousElementSibling;
            function updateLogo() {
                var ok=img.complete && img.naturalWidth>0;
                img.classList.toggle("is-loaded", ok);
                if(fallback){fallback.classList.toggle("is-hidden",ok);}
            }
            img.addEventListener("load",updateLogo); img.addEventListener("error",updateLogo); updateLogo();
        });
        var tbody=document.getElementById("slots-days"), dateInput=document.getElementById("slots-date");
        var prev=document.getElementById("slots-prev"), next=document.getElementById("slots-next"), todayButton=document.getElementById("slots-today");
        var weekLabel=document.getElementById("slots-week-label"), summaryDate=document.getElementById("slots-summary-date"), summaryTime=document.getElementById("slots-summary-time");
        var status=document.getElementById("slots-status"), book=document.getElementById("slots-book");
        var now=clock(), selectedDate=nextDay(now), week=monday(selectedDate), selectedHour=null, selectedPeriod=null;
        var maxDate=add(now.day,365);
        dateInput.type="date"; // Progressive enhancement from the XHTML text control.
        dateInput.min=key(now.day); dateInput.max=key(maxDate);
        function clearTime(){ selectedHour=null; selectedPeriod=null; }
        function isAllowed(date,hour,group) { return date.getTime()<=maxDate.getTime() && windows(date)[group].indexOf(hour)!==-1 && canRequest(date,hour,now); }
        function cell(tag, text) { var el=document.createElement(tag); if (text!==undefined) { el.textContent=text; } return el; }
        function setDate(date) {
            if (!date || date.getTime()<now.day.getTime() || date.getTime()>maxDate.getTime()) { return false; }
            selectedDate=date; week=monday(date); clearTime(); render(); return true;
        }
        function renderSummary() {
            dateInput.value=key(selectedDate);
            summaryDate.textContent=longDate.format(selectedDate);
            summaryTime.textContent=selectedHour===null?"Choose a time from the schedule.":timeText(selectedHour)+" · "+period[selectedPeriod];
            var enabled=selectedHour!==null && isAllowed(selectedDate,selectedHour,selectedPeriod);
            book.classList.toggle("is-disabled",!enabled);
            book.setAttribute("aria-disabled",String(!enabled));
            if (enabled) {
                book.href="bookslot.html#bookingform";
                status.textContent="Selected preference only. Enter these details in the booking form.";
            } else {
                book.removeAttribute("href");
                status.textContent=windows(selectedDate).some(function(group){return group.some(function(hour){return canRequest(selectedDate,hour,now);});})?"Select a time to continue.":"No future sample times remain for this day. Choose another date.";
            }
        }
        function render() {
            weekLabel.textContent=rangeLabel(week);
            prev.disabled=week.getTime()<=monday(now.day).getTime();
            next.disabled=add(week,7).getTime()>maxDate.getTime();
            tbody.textContent="";
            for (var i=0;i<7;i++) {
                (function(date) {
                    var row=cell("tr");
                    if (key(date)===key(selectedDate)) { row.classList.add("is-selected"); }
                    if (date.getTime()<now.day.getTime()) { row.classList.add("is-past"); }
                    var heading=cell("th",dateFormat.format(date)); heading.scope="row";
                    if(key(date)===key(now.day)){heading.appendChild(cell("span","Today"));}
                    row.appendChild(heading);
                    windows(date).forEach(function(hours,group) {
                        var td=cell("td");
                        if(!hours.length) {
                            var unavailable=cell("span","Not offered"); unavailable.className="slots-unavailable"; td.appendChild(unavailable);
                        } else {
                            var box=cell("div"); box.className="slots-time-group";
                            hours.forEach(function(hour) {
                                var button=cell("button",timeText(hour)); button.type="button"; button.className="slots-time";
                                button.disabled=!isAllowed(date,hour,group);
                                var chosen=key(date)===key(selectedDate) && selectedHour===hour && selectedPeriod===group;
                                button.classList.toggle("is-selected",chosen);
                                button.setAttribute("aria-pressed",String(chosen));
                                button.setAttribute("aria-label",longDate.format(date)+", "+timeText(hour)+(button.disabled?", unavailable":""));
                                button.addEventListener("click",function() {
                                    now=clock(); maxDate=add(now.day,365);
                                    if(!isAllowed(date,hour,group)){clearTime();render();return;}
                                    selectedDate=date; selectedHour=hour; selectedPeriod=group;
                                    // Update all selected styles and retain keyboard focus.
                                    render();
                                    var active=tbody.querySelector(".slots-time.is-selected");
                                    if(active){active.focus({preventScroll:true});}
                                });
                                box.appendChild(button);
                            });
                            td.appendChild(box);
                        }
                        row.appendChild(td);
                    });
                    tbody.appendChild(row);
                })(add(week,i));
            }
            renderSummary();
        }
        function changeWeek(delta) {
            var desired=add(week,delta*7);
            if(desired.getTime()<monday(now.day).getTime() || desired.getTime()>maxDate.getTime()){return;}
            setDate(desired.getTime()<now.day.getTime()?now.day:desired);
        }
        prev.addEventListener("click",function(){changeWeek(-1);});
        next.addEventListener("click",function(){changeWeek(1);});
        todayButton.addEventListener("click",function(){setDate(now.day);});
        dateInput.addEventListener("change",function(){
            if(!setDate(parse(dateInput.value))){dateInput.value=key(selectedDate);status.textContent="Choose a date within the next twelve months.";}
        });
        book.addEventListener("click",function(event){
            now=clock();
            if(selectedHour===null || !isAllowed(selectedDate,selectedHour,selectedPeriod)){
                event.preventDefault(); clearTime();render();return;
            }
            // The group's existing booking form accepts morning/afternoon/evening, not exact time.
            // Preserve the preference in the URL for optional future integration.
            book.href="bookslot.html?date="+encodeURIComponent(key(selectedDate))+"&time="+periodValues[selectedPeriod]+"&preferredTime="+encodeURIComponent(timeText(selectedHour))+"#bookingform";
        });
        function refreshClock(){
            var updated=clock();
            if (key(updated.day)===key(now.day) && updated.minute===now.minute) { return; }
            var dayChanged = key(updated.day)!==key(now.day);
            now=updated; maxDate=add(now.day,365);
            dateInput.min=key(now.day); dateInput.max=key(maxDate);
            if(selectedDate.getTime()<now.day.getTime()){selectedDate=nextDay(now);week=monday(selectedDate);clearTime();}
            else if(selectedHour!==null && !isAllowed(selectedDate,selectedHour,selectedPeriod)){clearTime();}
            if(dayChanged && week.getTime()<monday(now.day).getTime()){week=monday(selectedDate);}
            render();
        }
        window.setInterval(refreshClock,60000);
        window.addEventListener("focus",refreshClock);
        document.addEventListener("visibilitychange",function(){if(!document.hidden){refreshClock();}});
        document.body.classList.add("slots-ready");
        render();
    });
})();
