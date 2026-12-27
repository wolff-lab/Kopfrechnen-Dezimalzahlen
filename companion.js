// Friendly, age-appropriate prompts. Never reveal a quiz answer.
const ENCOURAGEMENT=[
 'Das schaffst du! Ein kleiner Schritt nach dem anderen.',
 'Fehler sind keine Niederlage. Sie helfen uns, dazuzulernen.',
 'Nimm dir die Zeit, die du brauchst. Wir haben es nicht eilig.',
 'Jede gelöste Aufgabe bringt uns weiter. Bleib dran!',
 'Ich bleibe bei dir. Zusammen finden wir einen Weg.',
 'Du musst nicht alles sofort wissen. Probieren ist Teil des Abenteuers.'
];
export function novaAdvice({phase='play',target=null,finished=false,index=0}){
 if(phase==='quiz')return {text:index===0?'Hallo, ich bin NOVA! Ich begleite dich. Rechne in deinem Tempo, ich bin an deiner Seite.':ENCOURAGEMENT[(index-1)%ENCOURAGEMENT.length],map:false};
 if(index===0)return {text:'Ich bin NOVA, dein Begleiter! Wenn du einmal nicht weiterweißt, öffne einfach die Übersichtskarte. Dort findest du dein nächstes Ziel.',map:true};
 if(index%3===0){const tip={launch:'Du suchst die richtige Stelle an der Schlucht? Öffne die Karte. Die Jetpack-Startplattform ist dort markiert.',return:'Wir sind auf der östlichen Seite. Die Karte zeigt dir die richtige Plattform für den Rückflug.',rep:'Der Replikator hilft uns weiter. Auf der Karte habe ich ihn für dich markiert.',lab:'Unser nächstes Ziel ist die Forschungsstation. Öffne die Karte, um den Eingang zu finden.',core:'Wir sind fast am Ziel! Auf der Karte siehst du den goldenen Ring des NEXUS-Kerns.',secret:'Wenn du Lust auf eine weitere Entdeckung hast, sieh auf der Karte nach dem Geheimversteck.'};return {text:tip[target]||'Du kannst jederzeit die Karte öffnen. Sie hilft dir, dich zu orientieren.',map:true};}
 if(finished&&index%3===1)return {text:'Fantastisch, du hast die Mission gemeistert! Sei stolz auf das, was du geschafft hast.',map:false};
 return {text:ENCOURAGEMENT[(index-1)%ENCOURAGEMENT.length],map:false};
}
