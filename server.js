import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import path from 'path';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json());

const t = (en, fil) => ({ en, fil });

// ---------- GAME DATA (every string is { en, fil }) ----------
// ---- compact case builder: [en, fil] pairs ----
const P = (a) => ({ en: a[0], fil: a[1] });
const mk = (id, ti, loc, vi, su, cl, k, so, sm) => ({
  id, title: P(ti), playable: true, location: P(loc), victim: P(vi),
  suspects: su.map((s, i) => ({ id: 's' + (i + 1), name: s[0], role: P(s[1]), alibi: P(s[2]), tell: P(s[3]),
    lines: { friendly: P(s[2]), direct: P(s[3]), trap: P(s[4]), confront: P(s[5]) } })),
  clues: cl.map((c, i) => ({ id: 'c' + (i + 1), text: P(c), ptr: c[2] })),
  killer: 's' + (k + 1), solution: P(so), smiley: P(sm)
});
const EXTRA = [
mk(2, ["The Artist's Muse", "Ang Muse ng Pintor"], ["Marlowe Studio, Napa — 9:10 PM", "Marlowe Studio, Napa — 9:10 PM"],
 ["Painter Elena Marlowe collapsed after one glass of wine at her own preview.", "Bumagsak ang pintor na si Elena Marlowe matapos uminom ng alak sa sarili niyang preview."],
 [["Rafael Quinn", ["Rival painter", "Karibal na pintor"], ["\"I toasted her. I adored her work.\"", "\"Nag-toast ako. Hinahangaan ko ang gawa niya.\""], ["Green stains on his fingertips; hides his hands.", "May berdeng mantsa ang daliri; itinatago ang kamay."], ["He says 'the wine was fine' — before anyone said wine.", "Sabi niya 'maayos ang alak' — bago may nagsabing alak."], ["\"She was leaving my gallery! Years of my name made hers!\"", "\"Aalis siya sa gallery ko! Ako ang bumuo ng pangalan niya!\""]],
  ["Sofia Reyes", ["The muse", "Ang muse"], ["\"I was posing upstairs all night.\"", "\"Nagpo-pose ako sa itaas buong gabi.\""], ["Genuine tears; grips the sketchbook.", "Totoong luha; mahigpit hawak ang sketchbook."], ["Her story matches the guest list exactly.", "Tugma ang kuwento niya sa guest list."], ["\"We were in love. Why would I?\"", "\"Nagmamahalan kami. Bakit ko gagawin?\""]],
  ["Dr. Hugo Beck", ["Patron", "Patron"], ["\"I never drink red wine.\"", "\"Hindi ako umiinom ng pulang alak.\""], ["Calm, checks his watch twice.", "Kalmado, dalawang beses tumingin sa relo."], ["Receipts prove he bought the wine — as a gift.", "Pinapatunayan ng resibo na regalo niya ang alak."], ["\"A gift. Nothing more.\"", "\"Regalo lang. Wala nang iba.\""]]],
 [["Sketchbook: Elena drew herself leaving Quinn's gallery.", "Sketchbook: iginuhit ni Elena ang pag-alis niya sa gallery ni Quinn.", 0], ["Oleander traces found in the wine and in Quinn's studio.", "May oleander sa alak at sa studio ni Quinn.", 0], ["Sofia was seen upstairs by three guests.", "Nakita si Sofia sa itaas ng tatlong bisita.", -1], ["The cork was re-sealed with studio wax.", "Muling tinakpan ang tapon ng wax ng studio.", 0], ["Beck's gift receipt is dated a month ago.", "Isang buwan na ang resibo ng regalo ni Beck.", -1]],
 0, ["Quinn poisoned the bottle with oleander from his studio when Elena announced she was leaving. His green-stained hands and slip about 'the wine' betrayed him.", "Nilason ni Quinn ang bote ng oleander nang ianunsyo ni Elena ang pag-alis. Ang berdeng kamay at ang 'alak' na nasabi niya ang bumunyag sa kanya."], ["A ◡ in green paint on the easel.", "Isang ◡ na berdeng pintura sa easel."]),
mk(3, ["The Midnight Ferry", "Ang Hatinggabing Ferry"], ["Pier 12, Bay Ferry — 12:05 AM", "Pier 12, Bay Ferry — 12:05 AM"],
 ["Marco Tan was found dead on the lower deck of the last ferry.", "Natagpuang patay si Marco Tan sa ibabang deck ng huling ferry."],
 [["Nora Lim", ["Business partner", "Kasosyo"], ["\"I took the 11 PM ferry home. Never saw him.\"", "\"Sumakay ako ng 11 PM na ferry. Hindi ko siya nakita.\""], ["Rehearsed, smooth, never repeats words.", "Nakabisado, makinis, hindi umuulit ng salita."], ["The 11 PM run was cancelled for fog.", "Kinansela ang 11 PM na biyahe dahil sa hamog."], ["\"I took the last one. With him. We argued. He fell!\"", "\"Sumakay ako sa huli. Kasama siya. Nagtalo kami. Nahulog siya!\""]],
  ["Ben Cruz", ["Deckhand", "Deckhand"], ["\"I was mopping the upper deck.\"", "\"Nagma-mop ako sa itaas.\""], ["Nervous, but about a small theft.", "Kinakabahan, pero dahil sa maliit na nakaw."], ["Log shows he clocked out at 11:50.", "Ayon sa log, nag-clock out siya ng 11:50."], ["\"I took a wallet earlier. Not his!\"", "\"Kumuha ako ng pitaka kanina. Hindi sa kanya!\""]],
  ["Ida Park", ["Passenger", "Pasahero"], ["\"I slept in the cabin the whole way.\"", "\"Natulog ako sa cabin buong biyahe.\""], ["Honest and tired.", "Tapat at pagod."], ["Ticket stub confirms the midnight sailing.", "Kinukumpirma ng ticket ang hatinggabing biyahe."], ["\"I heard shouting near the stairs.\"", "\"Narinig kong may sigawan sa hagdan.\""]]],
 [["Port record: the 11 PM ferry was cancelled — fog.", "Tala ng pantalan: kinansela ang 11 PM — hamog.", 0], ["Nora's ticket is for the midnight ferry.", "Ang ticket ni Nora ay para sa hatinggabi.", 0], ["Marco's phone: 'meeting Nora — deck'.", "Telepono ni Marco: 'kita kay Nora — deck'.", 0], ["Ben's log: clocked out 11:50.", "Log ni Ben: nag-clock out 11:50.", -1], ["Ida heard a woman's voice near the stairs.", "Narinig ni Ida ang boses ng babae sa hagdan.", 0]],
 0, ["Nora lied about the 11 PM ferry — fog cancelled it. She met Marco on the midnight sailing and pushed him down the stairs.", "Nagsinungaling si Nora tungkol sa 11 PM — kinansela ito ng hamog. Nakipagkita siya kay Marco sa hatinggabi at itinulak siya sa hagdan."], ["A ◡ scratched into the railing.", "Isang ◡ na kinalmot sa rehas."]),
mk(4, ["The Charity Lie", "Ang Kasinungalingan ng Charity"], ["Hope Foundation, Oakland — 7:30 AM", "Hope Foundation, Oakland — 7:30 AM"],
 ["Accountant Paul Whitmore died in a 'hit-and-run' the day before he met a journalist.", "Namatay sa 'hit-and-run' ang accountant na si Paul Whitmore isang araw bago makipagkita sa mamamahayag."],
 [["Margaret Doyle", ["Foundation director", "Direktor"], ["\"Paul was family. I'm devastated.\"", "\"Pamilya si Paul. Wasak ako.\""], ["Dabs dry eyes; rehearsed grief.", "Pinupunasan ang tuyong mata; praktisadong lungkot."], ["She knew he'd planned to talk to press.", "Alam niyang kakausapin ni Paul ang press."], ["\"He'd have destroyed everything I built!\"", "\"Wawasakin niya ang binuo ko!\""]],
  ["Carl Whitmore", ["Brother", "Kapatid"], ["\"I was at work. Ask my boss.\"", "\"Nasa trabaho ako. Itanong sa amo ko.\""], ["Angry, grieving, honest.", "Galit, nagdadalamhati, tapat."], ["Boss confirms Carl was in a meeting.", "Kinukumpirma ng amo na may meeting si Carl."], ["\"Paul told me about the books.\"", "\"Sinabi ni Paul ang tungkol sa libro.\""]],
  ["Ted Wren", ["Board treasurer", "Ingat-yaman ng lupon"], ["\"I only sign what Margaret gives me.\"", "\"Pinipirmahan ko lang ang bigay ni Margaret.\""], ["Sweats, avoids eye contact.", "Pawisan, umiiwas tumingin."], ["His signature differs on three checks.", "Magkaiba ang pirma niya sa tatlong tseke."], ["\"She forged them. I'm just afraid.\"", "\"Peke niya ang mga iyon. Takot lang ako.\""]]],
 [["Forged board signatures on $240k in checks.", "Pekeng pirma sa $240k na tseke.", 0], ["Paul's email: 'Meeting reporter Friday.' Only Margaret was told.", "Email ni Paul: 'Reporter sa Biyernes.' Si Margaret lang ang sinabihan.", 0], ["Ted's pen strokes differ from the forgeries.", "Magkaiba ang guhit ng pirma ni Ted at ng peke.", -1], ["Margaret's car has fresh bodywork.", "Bagong ayos ang kotse ni Margaret.", 0], ["Carl was in a recorded meeting at the time.", "May recorded na meeting si Carl.", -1]],
 0, ["Margaret embezzled and forged signatures. Paul told only her about the reporter; she ran him down and repaired her car.", "Ninakaw ni Margaret ang pondo at pinekeng pirma. Siya lang ang sinabihan ni Paul; binangga niya ito at ipinaayos ang kotse."], ["A ◡ drawn on Paul's last receipt.", "Isang ◡ sa huling resibo ni Paul."]),
mk(5, ["The Empty Safe", "Ang Walang Lamang Vault"], ["First Pacific Bank, Fresno — 6:00 AM", "First Pacific Bank, Fresno — 6:00 AM"],
 ["Guard Dennis Ruiz found dead beside an open, empty vault.", "Natagpuang patay si guard Dennis Ruiz sa tabi ng bukas at walang lamang vault."],
 [["Tom Hargrove", ["Branch manager", "Manager"], ["\"I changed nothing. I was home.\"", "\"Wala akong binago. Nasa bahay ako.\""], ["Fixes his tie when lying.", "Inaayos ang kurbata kapag nagsisinungaling."], ["Only he knew the new combination.", "Siya lang ang may alam ng bagong combination."], ["\"The money's in the boiler room. Never left.\"", "\"Nasa boiler room ang pera. Hindi lumabas.\""]],
  ["Lena Ortiz", ["Teller", "Teller"], ["\"I left at five, ask the cameras.\"", "\"Umalis ako ng lima, itanong sa camera.\""], ["Open, sad about Dennis.", "Bukas ang loob, malungkot kay Dennis."], ["Camera confirms she left at 5:02.", "Kinukumpirma ng camera na umalis siya ng 5:02.", ], ["\"Dennis was kind to me.\"", "\"Mabait si Dennis sa akin.\""]],
  ["Jack Moss", ["Night cleaner", "Tagalinis"], ["\"I cleaned the lobby and left.\"", "\"Naglinis ako sa lobby at umalis.\""], ["Shaky hands from a bad history.", "Nanginginig ang kamay dahil sa nakaraan."], ["He has a record, but no vault access.", "May record siya pero walang access sa vault."], ["\"I steal nothing. Not anymore.\"", "\"Wala akong ninanakaw. Hindi na.\""]]],
 [["Vault combination changed Monday by manager credentials.", "Binago ang combination noong Lunes gamit ang manager credentials.", 0], ["Blackmail note found in Dennis's locker.", "Blackmail na sulat sa locker ni Dennis.", 0], ["Boiler room: bundled cash behind a panel.", "Boiler room: nakabundle na pera sa likod ng panel.", 0], ["Lena clocked out at 5:02 on camera.", "Nag-clock out si Lena ng 5:02 sa camera.", -1], ["Jack's keycard never opened the vault.", "Hindi nabuksan ng keycard ni Jack ang vault.", -1]],
 0, ["Tom staged a theft. Dennis noticed the changed combination and tried to blackmail him; Tom killed him. The cash never left the building.", "Ginawa ni Tom ang pekeng nakaw. Napansin ni Dennis ang bagong combination at nag-blackmail; pinatay siya ni Tom. Hindi lumabas ang pera."], ["A ◡ in the vault dust.", "Isang ◡ sa alikabok ng vault."]),
mk(6, ["The Wedding Rehearsal", "Ang Rehearsal ng Kasal"], ["Seabreeze Chapel, Monterey — 6:45 PM", "Seabreeze Chapel, Monterey — 6:45 PM"],
 ["Arthur Pell, the groom's uncle, collapsed after the ceremonial wine toast.", "Bumagsak si Arthur Pell, tiyuhin ng lalaking ikakasal, matapos ang ceremonial toast."],
 [["Gerald Pell", ["Groom's father", "Ama ng groom"], ["\"My brother was my best friend.\"", "\"Matalik kong kaibigan ang kapatid ko.\""], ["Pours a drink during the grief. Hands steady.", "Nagsasalin ng inumin habang nagdadalamhati. Matatag ang kamay."], ["He knew about the 'old debt' Arthur wanted repaid.", "Alam niya ang 'lumang utang' na singilin ni Arthur."], ["\"Arthur would have ruined us. I only wanted time.\"", "\"Wawasakin kami ni Arthur. Oras lang ang gusto ko.\""]],
  ["Vanessa Hale", ["Groom's ex", "Ex ng groom"], ["\"I came to say goodbye. Left early.\"", "\"Nagpaalam lang ako. Maaga akong umalis.\""], ["Defensive but honest.", "Depensiba pero tapat."], ["Guest log shows she left at 6:20.", "Ayon sa guest log, umalis siya ng 6:20."], ["\"I wanted him back. I didn't want anyone dead.\"", "\"Gusto ko siyang balikan. Hindi ang may mamatay.\""]],
  ["Priya Nair", ["Bride", "Ikakasal"], ["\"I was getting ready. Ask my bridesmaids.\"", "\"Nag-aayos ako. Itanong sa bridesmaids.\""], ["Pale, protective of her secret.", "Maputla, pinoprotektahan ang lihim."], ["Her heart condition is why she skipped the wine.", "Dahil sa sakit sa puso, hindi siya uminom."], ["\"I didn't tell anyone I was ill.\"", "\"Hindi ko sinabing may sakit ako.\""]]],
 [["The toast bottle held foxglove, bought in Gerald's name.", "May foxglove ang bote, binili sa pangalan ni Gerald.", 0], ["Old promissory note: Gerald owes Arthur $90k.", "Lumang promissory note: may utang si Gerald kay Arthur na $90k.", 0], ["Vanessa left the chapel at 6:20 on the log.", "Umalis si Vanessa ng 6:20 sa log.", -1], ["Priya's pills explain her skipping the wine.", "Ipinapaliwanag ng gamot ni Priya kung bakit hindi siya uminom.", -1], ["Gerald poured the wine himself — and abstained.", "Si Gerald mismo ang nagsalin — at hindi uminom.", 0]],
 0, ["Gerald poisoned the ceremonial wine to erase his $90k debt to Arthur, then avoided drinking it.", "Nilason ni Gerald ang alak para mabura ang $90k na utang kay Arthur, at hindi siya uminom."], ["A ◡ drawn in the altar candle wax.", "Isang ◡ sa wax ng kandila."]),
mk(7, ["The Lighthouse Keeper", "Ang Tagapagbantay ng Parola"], ["Gull Rock Island — storm, 2:00 AM", "Gull Rock Island — bagyo, 2:00 AM"],
 ["Keeper Edmund Shaw was found at the base of the tower. The radio is smashed.", "Natagpuan si Edmund Shaw sa paanan ng tore. Sira ang radyo."],
 [["Silas Shaw", ["Elder brother", "Nakatatandang kapatid"], ["\"We argued at dinner, then I slept.\"", "\"Nagtalo kami sa hapunan, tapos natulog ako.\""], ["Resents his brother's inheritance share.", "May sama ng loob sa mana ng kapatid."], ["His boots are wet — storm began at midnight.", "Basa ang bota niya — hatinggabi nagsimula ang bagyo."], ["\"He got the lighthouse! I carried that place for years!\"", "\"Siya ang nakakuha ng parola! Ako ang nag-alaga!\""]],
  ["Owen Shaw", ["Younger brother", "Nakababatang kapatid"], ["\"I was in the generator shed.\"", "\"Nasa generator shed ako.\""], ["Fearful, not guilty.", "Takot, hindi nagkasala."], ["Generator log supports him.", "Sinusuportahan siya ng generator log."], ["\"Silas always hated me.\"", "\"Laging galit sa akin si Silas.\""]],
  ["Marta Voss", ["Supply boat crew", "Tripulante"], ["\"I stayed on the boat all night.\"", "\"Nasa bangka ako buong gabi.\""], ["Truthful, uneasy about the storm.", "Tapat, balisa sa bagyo."], ["The boat's logbook shows she never landed.", "Walang landing sa logbook ng bangka.", ], ["\"I never left the dock.\"", "\"Hindi ako umalis sa pantalan.\""]]],
 [["Radio cut with a tool from Silas's toolbox.", "Pinutol ang radyo gamit ang tool ni Silas.", 0], ["Wet boots outside Silas's door — before the rain.", "Basang bota sa labas ng pinto ni Silas — bago umulan.", 0], ["Generator log: Owen present 1:00–3:00.", "Generator log: naroon si Owen 1:00–3:00.", -1], ["Will: lighthouse goes solely to Edmund.", "Habilin: kay Edmund lang ang parola.", 0], ["Marta's logbook shows no landing.", "Walang landing sa logbook ni Marta.", -1]],
 0, ["Silas cut the radio, struck down Edmund for the inheritance, and his wet boots proved he was outside before the rain.", "Pinutol ni Silas ang radyo, pinatay si Edmund dahil sa mana, at ang basang bota ang nagpatunay na nasa labas siya bago umulan."], ["A ◡ in condensation on the lamp glass.", "Isang ◡ sa singaw ng salamin ng lampara."]),
mk(8, ["The Gallery Opening", "Ang Pagbubukas ng Gallery"], ["Crowe Gallery, San Francisco — 10:30 PM", "Crowe Gallery, San Francisco — 10:30 PM"],
 ["Appraiser Alan Voss was found dead beside a slashed canvas after exposing a forgery.", "Natagpuang patay ang appraiser na si Alan Voss sa tabi ng hiniwang canvas matapos ibunyag ang peke."],
 [["Isabel Crowe", ["Gallery co-owner", "Kasamang may-ari"], ["\"I was greeting guests in the front.\"", "\"Binabati ko ang bisita sa harap.\""], ["Overly calm, touches her necklace.", "Sobrang kalmado, hinahawakan ang kuwintas."], ["The signature on the 'masterpiece' matches her handwriting.", "Tugma ang pirma sa sulat-kamay niya."], ["\"I painted it. We were drowning in debt!\"", "\"Ako ang gumuhit. Lunod kami sa utang!\""]],
  ["Marcus Dell", ["Art dealer", "Art dealer"], ["\"I threatened him in public, so?\"", "\"Binantaan ko siya sa publiko, ano ngayon?\""], ["Loud, bluffs, not violent.", "Maingay, nagyayabang, hindi marahas."], ["He left with six witnesses at ten.", "Umalis siya ng alas diyes kasama ang anim na saksi."], ["\"Yes I was angry. I didn't kill him.\"", "\"Oo, galit ako. Hindi ko siya pinatay.\""]],
  ["Yuki Sato", ["Security", "Seguridad"], ["\"I watched the east door.\"", "\"Binantayan ko ang silangang pinto.\""], ["Steady, observant.", "Matatag, mapagmasid."], ["Camera shows only Isabel entered the back room.", "Si Isabel lang ang pumasok sa likod sa camera."], ["\"Only Ms. Crowe went back there.\"", "\"Si Ms. Crowe lang ang pumunta roon.\""]]],
 [["Signature letter forms match Isabel's handwriting.", "Tugma ang titik ng pirma sa sulat-kamay ni Isabel.", 0], ["Canvas was cut from the frame — a razor from the front desk.", "Hiniwa ang canvas — labaha mula sa front desk.", 0], ["Marcus has an alibi with six witnesses.", "May anim na saksi si Marcus.", -1], ["Back-room camera: only Isabel entered.", "Camera sa likod: si Isabel lang ang pumasok.", 0], ["Gallery ledger: $400k owed to creditors.", "Ledger: $400k ang utang sa nagpapautang.", 0]],
 0, ["Isabel forged the 'lost masterpiece' to save the failing gallery. When Alan exposed her, she killed him and cut the canvas to destroy the evidence.", "Pinekean ni Isabel ang 'nawawalang obra' para iligtas ang gallery. Nang ibunyag ni Alan, pinatay niya ito at hiniwa ang canvas."], ["A ◡ in the signature flourish.", "Isang ◡ sa dulo ng pirma."]),
{ id: 9, title: P(["Face to Face", "Harapan"]), playable: true, finale: true,
  location: P(["Pier 9 Lighthouse — midnight", "Parola ng Pier 9 — hatinggabi"]),
  victim: P(["'Come alone. Don't bring your team. You're the only one who understands me.'", "'Pumunta kang mag-isa. Huwag isama ang koponan. Ikaw lang ang nakakaintindi sa akin.'"]),
  lines: [P(["\"I've left you eight signatures, Julian. You're the only one who read them.\"", "\"Walong lagda ang iniwan ko, Julian. Ikaw lang ang nakabasa.\""]),
          P(["\"Do you hate me? Or do you only hate that I see you?\"", "\"Galit ka ba sa akin? O galit ka lang dahil kita kita?\""])] }
];
const ENDINGS = {
  good: P(["You out-think him without losing yourself. Your team storms in — he surrenders to a man who just looks, and understands.", "Natalo mo siya nang hindi nawawala sa sarili. Pumasok ang koponan mo — sumuko siya sa lalaking nagmamasid lang."]),
  neutral: P(["He slips away into the fog, smiling. The case stays open — and so do you.", "Nakatakas siya sa hamog, nakangiti. Bukas pa ang kaso — at ikaw rin."]),
  dark: P(["You become the mirror he wanted. He smiles — and so do you. ◡", "Naging salamin ka ng gusto niya. Ngumiti siya — at ikaw rin. ◡"])
};

const CASES = [
  {
    id: 1,
    title: t("The Politician's Secret", "Ang Lihim ng Politiko"),
    playable: true,
    victim: t("Councilman Raymond Hale, 54, found hanged in his study. Ruled a suicide.",
              "Konsehal Raymond Hale, 54, natagpuang nakabitin sa kanyang study. Itinuring na pagpapatiwakal."),
    location: t("Hale Residence, Sacramento — 11:40 PM", "Tahanan ng mga Hale, Sacramento — 11:40 PM"),
    suspects: [
      { id: "s1", name: "Diane Hale", role: t("Wife", "Asawa"),
        alibi: t("Says she was asleep upstairs with a sleeping pill.", "Sabi niya ay tulog siya sa itaas dahil sa sleeping pill."),
        tell: t("Cries without tears; touches her wedding ring when asked about money.", "Umiiyak nang walang luha; hinahawakan ang singsing kapag tinanong tungkol sa pera."),
        lines: {
          friendly: t("\"Ray was under so much stress. I should have seen it.\"", "\"Sobrang stress ni Ray. Dapat napansin ko.\""),
          direct: t("\"I told you, I took my pill at ten and slept. Ask anyone.\"", "\"Sabi ko na, uminom ako ng pill ng alas diyes at natulog.\""),
          trap: t("She says she never entered the study — yet knew the desk lamp was off.", "Sabi niya hindi siya pumasok sa study — pero alam niyang patay ang lampara."),
          confront: t("\"Fine. I saw the books. Ray was bleeding us dry. But I didn't kill him!\"", "\"Sige. Nakita ko ang mga libro. Inuubos kami ni Ray. Pero hindi ko siya pinatay!\"") } },
      { id: "s2", name: "Victor Strand", role: t("Campaign treasurer", "Ingat-yaman ng kampanya"),
        alibi: t("At a fundraiser until midnight — dozens saw him.", "Nasa fundraiser hanggang hatinggabi — maraming nakakita."),
        tell: t("Over-explains. Gives times to the minute.", "Sobrang magpaliwanag. Binibigay ang oras hanggang minuto."),
        lines: {
          friendly: t("\"Ray was like a brother. The books? Immaculate, always.\"", "\"Parang kapatid ko si Ray. Ang mga libro? Walang bahid.\""),
          direct: t("\"Eleven fifty-two I left the ballroom. Eleven fifty-two exactly.\"", "\"Alas onse singkuwenta'y dos ako umalis. Eksakto.\""),
          trap: t("He knows the study door was locked — a detail never released.", "Alam niyang naka-lock ang pinto — detalyeng hindi inilabas."),
          confront: t("\"He found the missing funds. I only moved them. I wasn't even there!\"", "\"Nakita niya ang nawawalang pondo. Inilipat ko lang. Wala ako roon!\"") } },
      { id: "s3", name: "Claire Aubrey", role: t("Hidden mistress", "Lihim na kalaguyo"),
        alibi: t("Home alone, watching TV.", "Mag-isa sa bahay, nanonood ng TV."),
        tell: t("Genuinely grieving — but she is hiding something small: a key.", "Totoong nagdadalamhati — pero may tinatago: isang susi."),
        lines: {
          friendly: t("\"He promised he'd leave her after the election.\"", "\"Pinangako niyang iiwan niya siya pagkatapos ng eleksyon.\""),
          direct: t("\"I loved him. Why would I hurt him?\"", "\"Mahal ko siya. Bakit ko siya sasaktan?\""),
          trap: t("She admits Ray called at 11:15 — afraid. Not suicidal.", "Inamin niyang tumawag si Ray ng 11:15 — takot, hindi balisa."),
          confront: t("\"He said Victor threatened him. I kept quiet. I'm sorry.\"", "\"Sabi niya binantaan siya ni Victor. Nanahimik ako. Patawad.\"") } }
    ],
    clues: [
      { id: "c1", type: "physical", text: t("The chair beneath the body is tucked neatly under the desk — a man who steps off a chair doesn't tuck it in.", "Maayos na nakaipit ang upuan sa ilalim ng mesa — ang taong tumatalon mula sa upuan ay hindi iyon isinasaayos.") },
      { id: "c2", type: "physical", text: t("Rope fibers on the neck run upward-diagonal; the bruising suggests strangulation before hanging.", "Ang hibla ng lubid ay pahilis paitaas; ang pasa ay nagpapahiwatig ng pagsakal bago ibitin.") },
      { id: "c3", type: "testimonial", text: t("Neighbor heard two male voices arguing at 11:20 PM.", "May narinig ang kapitbahay na dalawang lalaking nagtatalo ng 11:20 PM.") },
      { id: "c4", type: "document", text: t("Ledger shows $380,000 moved to an offshore account — signed off by the treasurer.", "Ipinapakita ng ledger ang $380,000 na inilipat sa offshore — pinirmahan ng ingat-yaman.") },
      { id: "c5", type: "behavioral", text: t("Strand knew the study door was locked from inside — police never said so.", "Alam ni Strand na naka-lock ang pinto — hindi ito sinabi ng pulis.") },
      { id: "c6", type: "red-herring", text: t("A half-written note in Hale's handwriting says only 'I can't keep—'. The ink is a different pen.", "Isang kalahating sulat ni Hale: 'Hindi ko na kaya—'. Iba ang tinta ng panulat.") },
      { id: "c7", type: "testimonial", text: t("Claire received a frightened call from Hale at 11:15 PM.", "Tumanggap si Claire ng natatakot na tawag mula kay Hale ng 11:15 PM.") },
      { id: "c8", type: "physical", text: t("Strand's fundraiser checklist: he left the ballroom at 11:05, not 11:52. Ten minutes' drive.", "Ayon sa checklist ni Strand, umalis siya ng 11:05, hindi 11:52. Sampung minutong biyahe.") }
    ],
    killer: "s2",
    solution: t("Victor Strand embezzled campaign funds. Hale found out, called Claire in fear, and confronted Strand at 11:20. Strand strangled him and staged the hanging — but over-explained his timeline and knew details only the killer could.",
                "Ninakaw ni Victor Strand ang pondo. Nalaman ito ni Hale, tumawag kay Claire, at hinarap si Strand ng 11:20. Sinakal siya ni Strand at ginawang pagpapatiwakal — pero nagkamali siya sa pagpapaliwanag at alam ang detalyeng tanging ang pumatay lang ang may alam."),
    smiley: t("A tiny ◡ drawn in dust on the study window.", "Isang maliit na ◡ na iginuhit sa alikabok ng bintana.")
  }
].concat(EXTRA);

const TEAM = [
  { id: "lisbon", name: "Madeline Lisbon", role: t("Supervisor", "Superbisor"),
    hint: t("Start with the official record. Who benefits from calling this a suicide?", "Magsimula sa opisyal na ulat. Sino ang nakikinabang kung suicide ito?") },
  { id: "rigsby", name: "Wayne Rigsby", role: t("Street intelligence", "Kaalaman sa kalye"),
    hint: t("Money is the oldest motive. Follow it.", "Pera ang pinakamatandang motibo. Sundan mo.") },
  { id: "cho", name: "Kimball Cho", role: t("Contradictions", "Mga kontradiksyon"),
    hint: t("Check the timeline against the checklist. Someone rounds their numbers; someone doesn't.", "Ihambing ang timeline sa checklist. May nagbibilog ng oras; may hindi.") },
  { id: "vanpelt", name: "Grace Van Pelt", role: t("Digital & profiles", "Digital at profile"),
    hint: t("Phone records don't lie. Look at who called whom, and when.", "Hindi nagsisinungaling ang phone records. Tingnan kung sino ang tumawag at kailan.") }
];

// ---------- SESSION STATE (in-memory, single shared session) ----------
let session = { lang: 'en', save: { caseId: null, clueIds: [], deductions: {}, notes: {}, rank: 0, trust: { lisbon: 50, rigsby: 50, cho: 50, vanpelt: 50 } } };

CASES[0].clues.forEach(c=>c.ptr=({c3:1,c4:1,c5:1,c7:1,c8:1,c6:-1,c1:1,c2:1})[c.id]??-1);
CASES[0].suspects.forEach(()=>0);
const strip = (c) => ({ id: c.id, title: c.title, playable: c.playable, finale: !!c.finale });

app.get('/api/cases', (req, res) => res.json(CASES.map(strip)));
app.get('/api/case/:id', (req, res) => {
  const c = CASES.find(x => x.id === +req.params.id);
  if (!c) return res.status(404).json({ error: 'Case not found' });
  const { killer, solution, ...safe } = c; // never leak the answer up front
  res.json(safe);
});
app.post('/api/case/:id/accuse', (req, res) => {
  const c = CASES.find(x => x.id === +req.params.id);
  if (!c || !c.playable) return res.status(404).json({ error: 'Case not playable' });
  const correct = req.body.suspectId === c.killer;
  res.json({ correct, solution: correct ? c.solution : null, smiley: correct ? c.smiley : null });
});
app.post('/api/finale', (req, res) => {
  const tr = req.body.trust || {}; const v = Object.values(tr); const avg = v.length ? v.reduce((a, b) => a + b, 0) / v.length : 50;
  const e = req.body.choice === 'mirror' ? 'dark' : (req.body.choice === 'outthink' && avg >= 55) ? 'good' : 'neutral';
  res.json({ ending: e, text: ENDINGS[e] });
});
app.post('/api/save', (req, res) => { session.save = { ...session.save, ...req.body }; res.json({ ok: true }); });
app.get('/api/save', (req, res) => res.json(session.save));
app.post('/api/language', (req, res) => {
  if (!['en', 'fil'].includes(req.body.lang)) return res.status(400).json({ error: 'Use en or fil' });
  session.lang = req.body.lang; res.json({ lang: session.lang });
});
app.get('/api/language', (req, res) => res.json({ lang: session.lang }));
app.get('/api/team', (req, res) => res.json({ trust: session.save.trust, team: TEAM }));

app.use(express.static(__dirname));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Minds & Clues running on ${PORT}`));
