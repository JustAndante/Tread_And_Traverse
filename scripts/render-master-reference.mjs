// Read-only Unreal exports are inputs. This generator writes documentation only.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const [snapshotFile, graphDirectory] = process.argv.slice(2);
if (!snapshotFile || !graphDirectory) throw new Error('Usage: node scripts/render-master-reference.mjs capture-evidence.json graphs-directory');
const snapshot = JSON.parse(fs.readFileSync(snapshotFile, 'utf8'));
const master = snapshot.inventory.find(a=>a.asset.endsWith('BP_Tank_Master.BP_Tank_Master'));
if (!master?.authoredVariables) throw new Error('Current authored-variable export is required');
function tsv(file) { const [head,...lines]=fs.readFileSync(path.join(graphDirectory,file),'utf8').trim().split(/\r?\n/); const keys=head.split('\t'); return lines.map(line=>Object.fromEntries(line.split('\t').map((v,i)=>[keys[i],v]))); }
const nodes=tsv('nodes.tsv').filter(n=>n.Asset===master.asset);
const normalize=s=>s.replace(/[^\p{L}\p{N}]/gu,'').toLowerCase();
const refs=name=>nodes.filter(n=>/K2Node_Variable(Get|Set)$/.test(n.Class)&&normalize(n.Role)===normalize(name));
const called=name=>nodes.some(n=>/K2Node_(CallFunction|MacroInstance)$/.test(n.Class)&&
  (normalize(n.Role.split(':').at(-1))===normalize(name)||normalize(n.Title)===normalize(name)));
const variables=master.authoredVariables.map(v=>({...v,refs:refs(v.name)})).filter(v=>v.refs.length);
const functions=master.functionGraphs.filter(n=>n==='UserConstructionScript'||n.startsWith('OnRep_')||called(n));
const macros=master.macroGraphs.filter(called);
const desc={
  UserConstructionScript:['Настройка экземпляра в редакторе.','Instance setup in the editor.'],
  WheelMovCalculation:['Обновляет данные вращения колёс.','Updates wheel rotation data.'],
  CameraZoom:['Обновляет приближение выбранной камеры.','Updates the selected camera zoom.'],
  'Server_SeparateMovement DEV':['Передаёт тягу и торможение бортов общему обработчику поворота.','Passes per-side drive and braking to the shared tracked-steering handler.'],
  'Trace Of Weapon UIAim Calculation':['Собирает текущие источники наведения для Weapon System.','Collects the current aim sources for Weapon System.'],
  RotateVectorAroundAxis:['Вспомогательный поворот вектора вокруг оси.','Helper for rotating a vector around an axis.'],
  SetTracksTransform:['Применяет рассчитанные трансформы в старом Blueprint-пути гусениц. Не заменяет настройку Track Solver.','Applies transforms in the older Blueprint track route; not a substitute for Track Solver setup.'],
  AngularVelocity:['Вспомогательное вычисление угловой скорости.','Angular-velocity calculation helper.'],
  CreateDynamicMI:['Создаёт динамические экземпляры материалов.','Creates dynamic material instances.'],
  SetDriveTorqueBySide:['Передаёт тяговый момент выбранному борту.','Applies drive torque to the selected track side.'],
  SetDriveBrakeBySide:['Передаёт тормозной момент выбранному борту.','Applies brake torque to the selected track side.'],
  GetWheelsDebug:['Собирает отладочные данные колёс.','Collects wheel debug data.'],
  GetAvgWheelsAngularVelocity:['Вычисляет среднюю угловую скорость колёс.','Calculates average wheel angular velocity.'],
  'Replenish And Sync Weapon Ammo':['Пополняет выбранное оружие и синхронизирует его боезапас.','Replenishes the selected weapon and synchronizes ammunition.'],
  'Update Configured Weapon Replenishment':['Обновляет пополнение настроенного вооружения через общую систему боеприпасов.','Updates replenishment through the shared ammunition system.'],
  'Value Change Tracker':['Проверяет изменение значения.','Detects a value change.'],
  CalculateTruckTransform:['Вспомогательный расчёт положения звеньев в Blueprint-пути.','Helper for link transforms in the Blueprint track route.'],
  DebugSwitch:['Включает или выключает отладочное отображение.','Toggles debug display.'],
  SafeClampInterp:['Ограничивает и сглаживает значение.','Clamps and interpolates a value.'],
  ParabolicMarco:['Вспомогательное вычисление параболической зависимости.','Parabolic interpolation helper.'],
  CameraRotMacro:['Обрабатывает поворот камеры и ручной ввод наведения.','Handles camera rotation and manual aiming input.'],
  ServerMacro:['Разделяет серверное, локальное и удалённое обновление.','Separates server, local-owner and remote-proxy updates.'],
  GameMode:['Проверяет режим выполнения для общего графа.','Checks execution mode for the shared graph.'],
  FOVtoX:['Преобразует FOV для расчётов камеры.','Converts FOV for camera calculations.'],
};
const escape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\|/g,'&#124;').replace(/\r?\n/g,' ');
const code=s=>'`'+String(s).replace(/`/g,"'").replace(/\|/g,'&#124;')+'`';
const anchor=s=>'bp-'+normalize(s);
const digest=crypto.createHash('sha256').update(fs.readFileSync(snapshotFile)).digest('hex');
for (const [li,lang] of ['ru','en'].entries()) {
  const ru=lang==='ru', title=ru?'Пример интеграции: BP_Tank_Master':'Integration example: BP_Tank_Master';
  const lines=['---','layout: default',`title: "${title}"`,`description: "${ru?'Текущий справочник проекта по реальным Blueprint-графам':'Current project reference from actual Blueprint graphs'}"`,`lang: ${lang}`,'page_kind: reference','---','',`<!-- Generated by scripts/render-master-reference.mjs; source SHA256 ${digest}. -->`,'',`# ${title}`,'',ru?'Это справочник **готового примера**, а не список нод, которые нужно заново собрать. Т‑80 использует этот мастер как пример общей интеграции. Наследоваться от этого класса не обязательно; для своей машины начните с общего контракта интеграции и профилей; этот раздел помогает найти уже существующую логику.':'This is a reference for the **supplied example**, not a graph to rebuild. T‑80 uses this master as a shared-integration example. Deriving from this class is optional; start with the generic integration contract and profiles for your own vehicle; use this page to locate existing logic.','',ru?'Сверено с текущим `BP_Tank_Master` 6 сентября 2026. Названия сохранены как в проекте, включая старые написания. Значения — сохранённые настройки мастера, не рекомендации для другой модели.':'Checked against the current `BP_Tank_Master` on 6 September 2026. Names retain the project spelling, including older names. Values are the saved master defaults, not recommendations for another model.','',"{% include unreal-shot.html id='master-event-entry' %}",'',`## ${ru?'Где искать нужную логику':'Where to find the logic'} {#workflows}`,'',`| ${ru?'Задача':'Task'} | ${ru?'Откройте':'Open'} |`,'| --- | --- |',`| ${ru?'Начальная настройка':'Startup'} | ${code('EventGraph → BeginPlayMainParam')} |`,`| ${ru?'Покадровое обновление':'Per-frame updates'} | ${code('EventGraph → EventTick')} |`,`| ${ru?'Нажатие и отпускание огня':'Fire press/release'} | ${code('Server_Input')} |`,`| ${ru?'Проверка выстрела и завершение перезарядки':'Shot validation and reload completion'} | ${code('EventGraph')} — ${code('On Configured Weapon Trigger Pulse')}, ${code('On Configured Weapon Reload Due')} |`,`| ${ru?'Камеры и режим наведения':'Cameras and aiming mode'} | ${code('Client_InputGraph')}, ${code('CameraRotMacro')}, ${code('Trace Of Weapon UIAim Calculation')} |`,`| ${ru?'Запас и типы боеприпасов':'Ammunition reserve and types'} | ${code('AmmoSystem')} / ${code('BPC_AmmoSystem')} |`,'',`## ${ru?'Переменные':'Variables'} {#variables}`,'',ru?`${variables.length} собственных переменных имеют прямые Get/Set-ноды в текущих графах мастера. Компоненты и локальные переменные функций не входят в список. Отсутствие переменной здесь **не доказывает**, что её можно удалить: возможны внешние Blueprint, AnimBP и сохранённые настройки.`:`${variables.length} authored variables have direct Get/Set nodes in the current master graphs. Components and function-local variables are omitted. An absent variable is **not proof** that it is safe to delete; external Blueprints, AnimBPs and saved settings may use it.`,''];
  const groups=new Map();
  lines.push(`<label class="master-reference-search">${ru?'Найти переменную':'Find a variable'}<input type="search" data-master-filter placeholder="${ru?'Имя, категория или граф':'Name, category or graph'}"></label>`,
    '<p data-master-filter-status aria-live="polite"></p>','');
  for(const v of variables) { const category=v.category||'Other'; if(!groups.has(category))groups.set(category,[]); groups.get(category).push(v); }
  for(const [category,items] of [...groups].sort(([a],[b])=>a.localeCompare(b))) {
    lines.push(`<details markdown="1" class="master-reference-group"><summary>${escape(category.replaceAll('|',' › '))} · ${items.length}</summary>`,'',`| ${ru?'Переменная':'Variable'} | ${ru?'В мастере':'Master default'} | ${ru?'Где используется':'Used in'} |`,'| --- | --- | --- |');
    for(const v of items) {
      const graphs=[...new Set(v.refs.map(n=>n.Graph.split('.').at(-1)))];
      let value=v.value||'—';
      if(value.length>90) value=ru?'Смотрите значение в BP':'Inspect the value in BP';
      else value=value.replace(/(-?\d+)\.0+(?=[,)]|$)/g,'$1');
      lines.push(`| ${code(v.name)} | ${code(value)} | ${graphs.map(code).join('<br>')} |`);
    }
    lines.push('','</details>','');
  }
  for(const [id,names] of [['functions',functions],['macros',macros]]) {
    lines.push(`## ${id==='functions'?(ru?'Функции':'Functions'):(ru?'Макросы':'Macros')} {#${id}}`,'',ru?'Указаны вызываемые функции/макросы и автоматические обработчики. Откройте имя через **My Blueprint**.':'Lists called functions/macros and automatic handlers. Open the name in **My Blueprint**.','',`| ${ru?'Имя':'Name'} | ${ru?'Назначение':'Purpose'} |`,'| --- | --- |');
    for(const name of names) { const purpose=desc[name]?.[li]||(name.startsWith('OnRep_')?(ru?'Обновляет локальное представление после изменения реплицируемого состояния.':'Updates local presentation after replicated state changes.'):(ru?'Служебная логика мастера; смотрите комментарий внутри графа.':'Shared-master helper; see its graph comment.')); lines.push(`| <a id="${anchor(name)}"></a>${code(name)} | ${purpose} |`); }
    lines.push('');
  }
  lines.push(`## Event Dispatcher {#dispatchers}`,'',`| ${ru?'Имя':'Name'} | ${ru?'Назначение':'Purpose'} |`,'| --- | --- |',`| ${code('OnAmmoChanged')} | ${ru?'Уведомляет об изменении боеприпасов.':'Notifies listeners of ammunition changes.'} |`,`| ${code('OnUIStateChanged')} | ${ru?'Передаёт обновлённое состояние машины подписанным виджетам.':'Passes updated vehicle state to subscribed widgets.'} |`,'',`[${ru?'Настройка вооружения':'Weapon setup'}]({{ '/docs/vehicle-weapon-system.${lang}.html' | relative_url }}) · [${ru?'Публичные ноды плагина':'Plugin node reference'}]({{ '/docs/vehicle-weapon-blueprint-nodes.${lang}.html' | relative_url }})`,'');
  lines.push(`<script defer src="{{ '/assets/js/master-reference.js' | relative_url }}"></script>`,'');
  fs.writeFileSync(`docs/blueprint-authoring.${lang}.md`,lines.join('\n'));
}
console.log(JSON.stringify({variables:variables.length,functions:functions.length,macros:macros.length,dispatchers:master.dispatchers.length,sourceSha256:digest}));
