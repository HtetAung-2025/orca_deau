export type TemporaryStudent={id:string;name:string;booth_number:string;flower_name:string;flower_meaning:string;personality_tags:string[];struggle_episode:string;question_prompt:string;image_url?:string;is_active:boolean};

const names=["青木さくら","石井蓮","伊藤美月","井上陽菜","上田湊","遠藤花","大川悠真","大島葵","岡田結衣","小川奏","加藤凛","金子直人","川口杏","木村蒼","久保心春","熊谷航","小林紬","近藤晴","斎藤芽依","坂本樹","佐々木光","佐藤千尋","柴田空","清水七海","鈴木一花","関口陸","高橋心音","高田優","田中美緒","谷口楓","千葉海","中川莉子","中島陽","中村和奏","西川岳","西村穂乃香","野口朝陽","橋本愛","長谷川悠","服部美咲","浜田響","林詩織","原田新","平井灯","福田真央","藤井颯","藤田琴葉","前田拓海","松井咲","松本碧","丸山晴香","三浦朔","宮崎莉央","村上結","森大和","山口澪","山崎蓮花","山田匠","吉田茉白","渡辺陽向"];
const flowers=[
 ["桜","新しい始まりとやさしさ",["curious","gentle"]], ["椿","困難の中の優雅さ",["quiet","bold"]], ["ひまわり","まっすぐな希望",["bright","inventive"]], ["藤","つながりと歓迎",["patient","open"]], ["菖蒲","信じる心と静かな勇気",["technical","quiet"]], ["金木犀","記憶に残る気配",["sensory","craft"]], ["紫陽花","変化を受け入れる心",["adaptive","curious"]], ["朝顔","日々の小さな決意",["patient","focused"]], ["ラベンダー","穏やかな回復",["calm","inventive"]], ["梅","寒さに耐える強さ",["bold","resilient"]]
] as const;

export const temporaryStudents:TemporaryStudent[]=names.map((name,i)=>{const[f,meaning,tags]=flowers[i%flowers.length];return{id:`temp-${String(i+1).padStart(2,"0")}`,name,booth_number:`${String.fromCharCode(65+Math.floor(i/10))}-${String((i%10)+1).padStart(2,"0")}`,flower_name:f,flower_meaning:meaning,personality_tags:[...tags],struggle_episode:`${name}は、うまくいかなかった小さな試作を何度も見つめ直し、まだ名前のない可能性を形にしていきました。`,question_prompt:`あなたが${f}に感じるものを、作品のどこに見つけられますか？`,is_active:true}});
