// 원본 게임 로직 (Claude Design의 DCLogic 클래스). 읽기 전용 참고본 — 수정은 app/에서.
class Component extends DCLogic {
  // ===== 교사용 수정 영역: 기구 데이터 =====
  // base(기본 대체가능성 0~10)는 "게임용 설정값"이며 역사적 우열 판정이 아니다.
  static ORGS = [
    { id:'uijeongbu', name:'의정부', hanja:'議', icon:'Landmark', cat:'최고정무', title:'의정부 영의정',
      one:'3정승이 합의하여 국정을 총괄하는 최고 정무기구',
      detail:'영의정·좌의정·우의정 3정승이 나랏일을 의논해 결정하고, 백관을 통솔하며 6조의 업무를 조율한다.',
      status:'조선 최고의 정무기구. 다만 태종·세조 때는 6조 직계제로 위상이 약해졌고, 세종 때는 의정부 서사제로 강화되었다.',
      relation:'6조의 보고를 받아 심의하고 왕에게 올린다(서사제 시기). 삼사의 감찰·비판을 받는 대상이기도 하다.',
      problem:'여러 부서의 일을 한데 모아 조율할 곳이 사라져 정책이 엇갈리고, 국정이 왕 한 사람의 판단에만 기대게 된다.',
      args:['3정승의 합의는 한 사람의 독단을 막고 국정을 신중하게 만든다.','6조의 업무가 서로 충돌할 때 이를 조율하고 우선순위를 정하는 곳이 의정부다.','재정 위기일수록 나라 전체의 살림을 종합적으로 판단할 최고 회의가 필요하다.'],
      neo:'성리학은 왕이 어진 재상과 함께 다스리는 정치를 이상으로 여긴다. 재상 합의를 통한 국정 운영은 그 이념을 실현하는 방식이다.',
      finance:'재정 위기는 여러 부서가 얽힌 문제이므로, 지출 우선순위를 종합적으로 정할 최고 회의 기구를 없애면 위기가 더 커진다.',
      tags:['최고정무기구','의정부 서사제','6조 직계제','성리학적 통치이념'],
      keys:['3정승','삼정승','영의정','좌의정','우의정','합의','총괄','백관','통솔','조율','서사제','재상'],
      mis:['3정승','영의정','백관'], probKeys:['조율','독단','엇갈','혼선'],
      base:3, baseWhy:'실무는 6조가 하므로 대체할 수 있어 보이지만, 부서 간 조율과 합의 기능은 다른 곳에 없다.',
      counters:[
        {by:'yukjo', attack:'6조가 왕에게 바로 보고하면 되니 의정부는 없어도 된다.', keys:['직계','바로 보고','직접'], reply:'6조 직계제는 왕권을 강화하는 운영 방식이고, 의정부 서사제는 재상의 합의를 강화하는 운영 방식이오. 6조 여섯 부서의 일을 한자리에서 조율하는 곳은 의정부뿐이라, 6조가 대신할 수 없소.'},
        {by:'seungjeongwon', attack:'승정원이 왕명을 전달하니 의정부의 역할과 겹친다.', keys:['왕명','비서','전달'], reply:'승정원은 왕명을 전달하는 비서기관이고, 의정부는 국정을 심의하고 결정하는 최고 회의 기구요. 전달과 결정은 다른 일이오.'},
        {by:'saheonbu', attack:'재상들이 권력을 독점할 위험이 있다.', keys:['권력','독점','견제','위험'], reply:'그래서 삼사가 재상도 감찰하고 비판하오. 의정부는 견제를 받으며 합의로 국정을 이끄는 구조 속에 있소.'}],
      closing:'나랏일을 함께 의논하고 조율할 자리를 지켜 주소서. 그것이 위기를 넘는 길이옵니다.' },
    { id:'yukjo', name:'6조', hanja:'曹', icon:'Building2', cat:'행정', title:'6조 판서', alias:['6조','육조','이조','호조','예조','병조','형조','공조'],
      one:'이·호·예·병·형·공조로 나뉘어 실제 행정을 집행하는 기구',
      detail:'이조(문관 인사)·호조(호구·조세·재정)·예조(의례·외교·교육·과거)·병조(군사·무관 인사)·형조(법률·소송·노비)·공조(토목·건축·수공업)로 나뉘며, 각 조의 장관은 판서다.',
      status:'국가 행정 실무의 중심. 6조 직계제 시기에는 의정부를 거치지 않고 왕에게 직접 보고했다.',
      relation:'의정부의 조율을 받고 승정원을 통해 왕명을 받는다. 형조는 일반 사법을, 의금부는 특별 사법을 맡아 구분된다.',
      problem:'세금을 걷고 군대를 운영하고 관리를 뽑는 실무가 멈춰, 나라 살림 자체가 마비된다.',
      args:['호조가 없으면 조세와 재정을 관리할 수 없어 지금의 재정 위기를 해결할 수도 없다.','병조와 이조가 군사와 인사를 맡아 국가 운영의 기본 틀을 유지한다.','여섯 분야로 업무를 나눈 분업 체계 덕분에 행정이 전문적이고 효율적이다.'],
      neo:'성리학은 예와 학문으로 다스리는 정치를 강조한다. 예조가 의례·교육·과거를 맡아 그 통치이념을 실무로 뒷받침한다.',
      finance:'재정 위기를 해결하는 실무는 호조가 맡는다. 6조를 없애는 것은 위기를 수습할 손발을 자르는 일이다.',
      tags:['행정기구','6조 직계제','의정부 서사제','사법기구'],
      keys:['이조','호조','예조','병조','형조','공조','판서','인사','조세','재정','군사','외교','과거','토목','행정','실무'],
      mis:['판서'], probKeys:['마비','멈','세금','군대'],
      base:1, baseWhy:'국가 행정 실무 전체를 맡아 대신할 기구가 없어, 게임에서 가장 낮은 값으로 설정했다.',
      counters:[
        {by:'uijeongbu', attack:'6조의 일은 의정부가 직접 지휘하면 된다.', keys:['지휘','정승'], reply:'의정부는 심의하고 조율할 뿐, 세금 징수·군사·토목 같은 실무를 직접 집행하지 않소. 손발 없이 머리만으로는 나라가 움직이지 않으니 의정부가 대신할 수 없소.'},
        {by:'hanseongbu', attack:'한성부도 호적과 소송을 다루니 6조와 겹친다.', keys:['호적','수도','한양'], reply:'한성부는 수도 한양만 맡고, 6조는 전국을 대상으로 하오. 범위와 단위가 다르오.'},
        {by:'uigeumbu', attack:'사법은 의금부가 맡으면 형조는 필요 없다.', keys:['사법','재판','죄'], reply:'의금부는 왕명에 따른 반역·강상죄 같은 중대 범죄를 다루고, 형조는 백성의 일반 소송과 형벌을 다루오. 둘은 대상이 다르오.'}],
      closing:'6조는 나라의 손과 발이옵니다. 재정 위기를 수습할 실무를 맡겨 주소서.' },
    { id:'seungjeongwon', name:'승정원', hanja:'承', icon:'ScrollText', cat:'비서', title:'승정원 도승지',
      one:'왕명의 출납을 맡은 왕의 비서기관',
      detail:'도승지를 비롯한 6승지가 6조의 업무에 대응해 왕의 명령을 내려보내고 관청의 보고를 왕에게 올린다. 그 과정을 승정원일기로 기록했다.',
      status:'왕과 가장 가까운 비서기관으로, 왕권 행사를 실무적으로 뒷받침한다.',
      relation:'6승지가 6조에 대응하며, 의정부·6조·삼사의 문서가 승정원을 거쳐 왕에게 오간다.',
      problem:'왕명 전달이 지연되고 보고가 뒤섞여, 왕과 관청 사이의 문서·명령 흐름이 끊긴다.',
      args:['왕의 명령이 정확하고 빠르게 전달되어야 나라가 움직인다.','6승지가 6조 업무에 대응하므로 보고를 전문적으로 정리할 수 있다.','승정원일기는 왕명과 보고를 날마다 기록해 국정의 근거가 된다.'],
      neo:'성리학은 명분과 질서를 중시한다. 왕명이 정해진 절차에 따라 문서로 오가야 정치가 투명하고 바르게 운영된다.',
      finance:'적은 인원으로 모든 문서와 명령의 흐름을 관리하므로, 없애면 절감보다 행정 혼란의 비용이 더 크다.',
      tags:['행정기구','6조 직계제'],
      keys:['왕명','출납','비서','도승지','승지','승정원일기','전달','보고','문서'],
      mis:['왕명 출납','도승지','승정원일기'], probKeys:['지연','전달','끊','흐름'],
      base:5, baseWhy:'왕명 전달은 다른 관청이 일부 맡을 수 있어 보이지만, 문서 흐름을 한곳에서 관리하는 기능은 대체하기 어렵다.',
      counters:[
        {by:'yukjo', attack:'각 조가 왕에게 직접 보고하면 승정원은 필요 없다.', keys:['직접','보고'], reply:'여섯 조가 저마다 보고하면 문서가 뒤엉키오. 6승지가 6조에 하나씩 대응해 보고를 정리하고 왕명을 내려보내기에 혼선이 없으니, 6조가 이 일을 대신하기 어렵소.'},
        {by:'chunchugwan', attack:'기록은 춘추관이 하니 승정원일기는 겹친다.', keys:['기록','실록','일기'], reply:'승정원일기는 왕명 출납을 날마다 적은 업무 기록이고, 실록은 춘추관이 편찬하는 국가의 공식 역사요. 목적이 다르오.'},
        {by:'uijeongbu', attack:'의정부가 왕명을 전하면 된다.', keys:['정승','전하'], reply:'의정부는 국정을 심의하는 곳이지 매일 문서를 나르는 곳이 아니오. 최고 회의가 비서 일까지 맡으면 본래 기능이 약해지오.'}],
      closing:'왕명이 막힘없이 오가야 조정이 움직이옵니다. 승정원을 남겨 주소서.' },
    { id:'uigeumbu', name:'의금부', hanja:'禁', icon:'Gavel', cat:'사법', title:'의금부 판의금부사',
      one:'왕명에 따라 중대 범죄를 다루는 국왕 직속 특별 사법기구',
      detail:'반역 사건과 강상죄(임금·부모에 대한 도리를 어긴 죄) 같은 중대 범죄를 왕명에 따라 처리한다. 관원 상당수는 다른 관청 관원이 겸직했다.',
      status:'국왕 직속 특별 사법기구로, 일반 사법을 맡은 형조와 구분된다.',
      relation:'형조(6조)는 일반 소송·형벌을, 의금부는 왕명에 따른 특별 사건을 맡는다. 사헌부가 탄핵한 관리의 처벌에 관여하기도 했다.',
      problem:'반역·강상죄 같은 중대 사건을 일관되게 처리할 곳이 없어 나라의 기강과 질서가 흔들린다.',
      args:['반역처럼 국가 존립을 위협하는 사건은 왕명에 따른 특별 절차가 필요하다.','강상죄를 다루어 삼강오륜에 바탕을 둔 사회 질서를 지킨다.','관원 상당수가 겸직이라 폐지해도 재정 절감 효과가 크지 않다.'],
      neo:'성리학은 삼강오륜 같은 인륜 질서를 중시한다. 강상죄를 엄히 다루는 의금부는 그 질서를 법으로 지키는 기구다.',
      finance:'관원 상당수가 다른 관청 관원의 겸직이므로, 없애도 줄어드는 비용은 적고 사법 공백의 위험은 크다.',
      tags:['사법기구','성리학적 통치이념'],
      keys:['반역','강상','특별 사법','국왕 직속','왕명','중대 범죄','역모','겸직'],
      mis:['강상죄','반역'], probKeys:['기강','질서','공백','흔들'],
      base:7, baseWhy:'형조와 사법 기능이 겹쳐 보여 공격받기 쉽다. 다만 겸직 중심이라 폐지해도 절감 효과가 적다는 점은 존속 논거가 된다.',
      counters:[
        {by:'yukjo', attack:'형조가 법률과 소송을 맡으니 의금부는 형조에 합치면 된다.', keys:['소송','법률','합치'], reply:'형조는 백성의 일반 소송과 형벌을 맡고, 의금부는 왕명에 따른 반역·강상죄 같은 중대 범죄를 맡소. 사건의 성격과 절차가 다르오.'},
        {by:'saheonbu', attack:'관리의 잘못은 사헌부가 다루니 의금부는 겹친다.', keys:['감찰','관리','비리'], reply:'사헌부는 관리의 비리를 감찰하고 탄핵하는 곳이고, 의금부는 왕명으로 중대 범죄를 심문하고 처리하는 곳이오. 감찰과 재판은 다른 단계요.'},
        {by:'hanseongbu', attack:'겸직 관원이 많다면 사실상 필요 없는 기구 아닌가?', keys:['겸직','비용','절감'], reply:'겸직이기에 오히려 재정 부담이 적소. 없애도 아낄 돈은 적고, 중대 사건을 맡을 곳만 사라지오.'}],
      closing:'나라의 근본을 흔드는 죄를 다룰 곳을 남겨 두소서. 겸직이니 국고 부담도 적사옵니다.' },
    { id:'saheonbu', name:'사헌부', hanja:'憲', icon:'Eye', cat:'언론·감찰', title:'사헌부 대사헌',
      one:'관리의 비리를 감찰하고 사회 풍속을 바로잡는 기구',
      detail:'관리의 부정과 비리를 조사·탄핵하고 풍속을 바로잡는다. 사간원과 함께 대간으로 불리며, 관리 임명에 동의하는 서경에 참여했다.',
      status:'삼사의 하나로, 관리 사회의 기강을 담당한다. 장관은 대사헌이다.',
      relation:'사간원과 함께 대간을 이루어 서경에 참여했다. 감찰 대상은 관리이고, 사간원의 간쟁 대상은 왕이라 기능이 구분된다.',
      problem:'관리의 부정과 비리를 막을 장치가 사라져 부패가 늘고, 백성의 세금이 새어 나간다.',
      args:['관리의 부정을 감찰해야 세금이 새지 않고 재정이 바로 선다.','서경을 통해 자격 없는 사람이 관리가 되는 것을 막는다.','사회 풍속을 바로잡아 백성의 생활 질서를 지킨다.'],
      neo:'성리학은 관리의 도덕성과 청렴을 중시한다. 사헌부의 감찰은 덕으로 다스리는 정치를 관리 사회에서 실현하는 장치다.',
      finance:'재정이 어려울 때일수록 관리의 부정으로 새는 국고를 막아야 한다. 사헌부를 없애면 오히려 손실이 커진다.',
      tags:['언론기관(삼사)','감찰','성리학적 통치이념'],
      keys:['감찰','비리','부정','탄핵','풍속','대사헌','대간','서경','관리'],
      mis:['감찰','대사헌','풍속'], probKeys:['부패','부정','비리','새어'],
      base:6, baseWhy:'사간원과 함께 대간으로 묶여 기능이 겹쳐 보이지만, 감찰 대상이 관리라는 점에서 고유하다.',
      counters:[
        {by:'saganwon', attack:'사간원도 바른말을 하니 사헌부의 일을 함께 맡을 수 있다.', keys:['간쟁','간언','대간','바른말'], reply:'감찰은 관리를 향하고, 간쟁은 왕을 향하오. 관리의 비리를 조사하고 탄핵하는 일은 사헌부의 고유 기능이라 사간원이 대신할 수 없소.'},
        {by:'uigeumbu', attack:'죄지은 관리는 의금부가 처벌하면 된다.', keys:['처벌','재판','사법'], reply:'의금부는 이미 드러난 중대 범죄를 처리하는 곳이고, 사헌부는 평소 관리를 살펴 비리를 찾아내는 곳이오. 감찰이 없으면 처벌할 일도 드러나지 않소.'},
        {by:'uijeongbu', attack:'관리 감독은 의정부 정승들이 하면 된다.', keys:['정승','감독'], reply:'감독받는 쪽이 스스로를 감찰할 수는 없소. 재상까지 감찰하려면 독립된 사헌부가 필요하오.'}],
      closing:'관리가 청렴해야 국고가 지켜지옵니다. 감찰의 눈을 거두지 마소서.' },
    { id:'saganwon', name:'사간원', hanja:'諫', icon:'MessageSquareWarning', cat:'언론·간쟁', title:'사간원 대사간',
      one:'왕의 잘못과 정책을 비판하는 간쟁 기구',
      detail:'왕의 잘못된 행동이나 정책에 대해 바른말(간언)을 올린다. 사헌부와 함께 대간으로 불리며 서경에 참여했다.',
      status:'삼사의 하나로, 왕권을 견제하는 언론 기능의 중심이다. 장관은 대사간이다.',
      relation:'사헌부의 감찰 대상은 관리, 사간원의 간쟁 대상은 왕이라 구분된다. 홍문관과 함께 언론을 이끌었다.',
      problem:'왕의 잘못을 지적할 공식 통로가 사라져 왕의 독단을 막을 수 없게 된다.',
      args:['왕도 사람이므로 잘못할 수 있고, 이를 바로잡을 공식 통로가 필요하다.','간쟁은 한 사람의 독단을 막아 정책 실패를 줄인다.','관리 임명에 대한 서경에 참여해 인사의 공정성을 지킨다.'],
      neo:'성리학은 왕도 덕을 닦아야 하는 존재로 본다. 신하가 바른말로 왕을 깨우치는 간쟁은 왕도정치의 핵심 장치다.',
      finance:'재정 위기도 지출을 견제하지 못하면 커진다. 간쟁 기구를 없애면 같은 잘못이 되풀이될 수 있다.',
      tags:['언론기관(삼사)','간언','성리학적 통치이념'],
      keys:['간쟁','간언','바른말','비판','대사간','대간','왕의 잘못','견제','서경'],
      mis:['간쟁','간언','대사간'], probKeys:['독단','잘못','견제','되풀이'],
      base:7, baseWhy:'사헌부·홍문관과 언론 기능이 겹쳐 보여 공격받기 쉽다. 그러나 왕을 직접 비판하는 기능은 고유하다.',
      counters:[
        {by:'saheonbu', attack:'간쟁도 넓게 보면 바로잡는 일이니 사헌부가 함께 맡을 수 있다.', keys:['감찰','대간','대신'], reply:'감찰은 관리를 향하고, 간쟁은 왕을 향하오. 관리를 살피는 기구가 왕까지 비판하면 두 일 모두 약해지니 사헌부가 대신할 수 없소.'},
        {by:'hongmungwan', attack:'홍문관이 경연에서 왕에게 조언하니 사간원은 겹친다.', keys:['경연','자문','조언'], reply:'홍문관은 학문으로 왕을 자문하는 곳이고, 사간원은 정책과 행동의 잘못을 공식적으로 비판하는 곳이오. 조언과 간쟁은 다르오.'},
        {by:'uijeongbu', attack:'정승들이 왕께 직접 아뢰면 충분하다.', keys:['정승','아뢰'], reply:'정승은 정책을 집행하는 책임자라 스스로의 정책을 비판하기 어렵소. 독립된 간쟁 기구가 있어야 견제가 살아 있소.'}],
      closing:'듣기 싫은 말을 해 줄 신하를 남겨 두소서. 그것이 전하를 지키는 길이옵니다.' },
    { id:'hongmungwan', name:'홍문관', hanja:'弘', icon:'BookOpen', cat:'언론·자문', title:'홍문관 대제학',
      one:'궁중 서적을 관리하고 왕의 학문적 자문에 응하는 기구',
      detail:'궁중의 서적과 문서를 관리하고, 왕의 질문에 학문적으로 답한다. 왕과 신하가 함께 경전을 공부하며 정책을 논하는 경연을 주관했다.',
      status:'사헌부·사간원과 함께 삼사(언론기관)를 이룬다. 학문 연구와 정책 자문을 겸했다.',
      relation:'사간원·사헌부와 삼사를 이루어 언론을 이끌었다. 성균관이 인재를 기르는 교육기관이라면 홍문관은 왕을 보좌하는 학문기관이다.',
      problem:'경연이 사라져 왕이 학문과 정책을 신하와 함께 논할 자리가 없어지고, 왕의 판단이 독단으로 흐르기 쉽다.',
      args:['경연은 왕과 신하가 함께 공부하며 정책을 토론하는 자리다.','궁중 서적과 문서를 관리해 정책 결정의 근거 자료를 제공한다.','삼사의 하나로서 학문에 근거한 언론으로 정치를 바로잡는다.'],
      neo:'성리학은 왕이 끊임없이 학문을 닦아 덕을 쌓아야 한다고 본다. 경연은 그 수양을 제도로 만든 것이다.',
      finance:'경연은 큰돈이 들지 않으면서도 잘못된 정책을 미리 막아 준다. 홍문관을 없애면 더 큰 정책 손실이 생길 수 있다.',
      tags:['언론기관(삼사)','자문','경연','성리학적 통치이념'],
      keys:['경연','자문','서적','문서','학문','삼사','대제학','궁중'],
      mis:['경연','대제학'], probKeys:['독단','경연','근거','학문'],
      base:7, baseWhy:'사간원·성균관과 기능이 겹쳐 보여 공격받기 쉽다. 그러나 경연 주관과 왕의 학문 자문은 고유하다.',
      counters:[
        {by:'saganwon', attack:'왕께 바른말을 올리는 일은 사간원이 하니 홍문관은 책만 관리하면 된다.', keys:['간쟁','간언','바른말'], reply:'홍문관은 경연에서 학문으로 왕을 보좌하고 자문에 응하오. 사간원의 간쟁이 잘못을 지적하는 일이라면, 경연은 잘못이 생기기 전에 함께 공부하고 논의하는 일이라 서로 다르오.'},
        {by:'seonggyungwan', attack:'학문은 성균관에서 하니 홍문관은 겹친다.', keys:['교육','유학','학생'], reply:'성균관은 관리 후보인 유생을 가르치는 교육기관이고, 홍문관은 왕의 자문과 경연을 맡은 기관이오. 대상이 학생이냐 왕이냐로 다르오.'},
        {by:'chunchugwan', attack:'문서 관리는 춘추관도 하지 않는가?', keys:['기록','실록'], reply:'춘추관은 시정을 기록하고 실록을 편찬하오. 홍문관은 궁중 서적을 관리하며 그것으로 왕의 자문에 응하오. 기록과 자문은 다르오.'}],
      closing:'경연에서 전하와 함께 배우는 자리를 지켜 주소서.' },
    { id:'chunchugwan', name:'춘추관', hanja:'春', icon:'NotebookPen', cat:'기록', title:'춘추관 지사',
      one:'시정(국정)을 기록하고 실록을 편찬하는 기구',
      detail:'나랏일의 진행을 기록한 시정기를 정리하고, 왕이 죽은 뒤 실록을 편찬한다. 전임 관원보다 다른 관청 관원의 겸직이 중심이었다.',
      status:'국가의 공식 역사 기록을 맡은 기구로, 겸직 중심으로 운영되었다.',
      relation:'승정원일기가 왕명 출납의 업무 기록이라면, 춘추관은 이를 포함한 여러 기록을 모아 실록을 편찬한다.',
      problem:'국정의 기록이 끊겨 정책의 잘잘못을 돌아볼 근거가 사라지고, 후대가 교훈을 얻을 역사도 남지 않는다.',
      args:['기록이 남는다는 사실 자체가 왕과 관리의 행동을 조심스럽게 만든다.','실록은 정책을 돌아보고 교훈을 얻는 국가의 공식 근거다.','겸직 중심이라 폐지해도 재정 절감 효과가 거의 없다.'],
      neo:'성리학은 역사를 거울로 삼아 올바른 정치를 하라고 가르친다. 실록 편찬은 그 교훈을 남기는 일이다.',
      finance:'관원 대부분이 다른 관청의 겸직이므로 없애도 아낄 비용은 거의 없고, 잃는 기록의 가치는 크다.',
      tags:['성리학적 통치이념'],
      keys:['시정','기록','실록','편찬','사관','시정기','겸직','역사'],
      mis:['실록 편찬','시정기'], probKeys:['기록','교훈','근거','끊'],
      base:4, baseWhy:'기록은 당장의 행정에 필요해 보이지 않아 공격받을 수 있지만, 겸직 중심이라 폐지해도 절감 효과가 적다.',
      counters:[
        {by:'seungjeongwon', attack:'승정원일기가 있으니 실록 편찬은 겹친다.', keys:['일기','왕명'], reply:'승정원일기는 왕명 출납의 업무 기록이고, 실록은 시정기와 여러 기록을 모아 춘추관이 편찬하는 공식 역사요. 목적과 범위가 다르오.'},
        {by:'hongmungwan', attack:'기록과 서적은 홍문관이 관리하면 된다.', keys:['서적','문서'], reply:'홍문관은 서적을 관리하며 왕을 자문하고, 춘추관은 지금의 국정을 기록하오. 자문과 기록은 다른 일이오.'},
        {by:'yukjo', attack:'당장 나라 살림에 도움이 안 되는 기록은 줄여야 한다.', keys:['재정','살림','비용','절감'], reply:'춘추관은 겸직 중심이라 아낄 돈이 거의 없소. 기록을 없애면 정책의 잘잘못을 돌아볼 근거만 잃소.'}],
      closing:'기록은 다음 시대의 거울이옵니다. 겸직이니 국고 부담도 적사옵니다.' },
    { id:'hanseongbu', name:'한성부', hanja:'漢', icon:'MapPinned', cat:'수도행정', title:'한성부 판윤',
      one:'수도 한양의 행정을 맡은 기구',
      detail:'한양의 호적·토지·도로·도시 관리를 맡고, 수도와 관련된 일부 소송을 처리했다. 장관은 판윤이다.',
      status:'수도 행정을 전담하는 기구로, 도성의 질서와 백성의 생활을 관리했다.',
      relation:'6조가 전국 단위의 행정을 맡는다면, 한성부는 수도 한양이라는 특정 지역을 전담한다.',
      problem:'인구가 몰린 수도의 호적·토지·도로 관리가 무너져 도성의 질서가 흔들리고 백성의 생활이 불편해진다.',
      args:['수도에는 사람과 관청이 몰려 있어 전담 행정 기구가 필요하다.','호적과 토지를 관리해야 수도에서 세금과 부역을 공정하게 정할 수 있다.','도로와 도시를 관리해 궁궐과 관청이 있는 도성을 안정적으로 유지한다.'],
      neo:'성리학은 백성을 나라의 근본으로 보는 민본을 강조한다. 수도 백성의 삶을 돌보는 한성부는 민본 정치를 실천하는 기구다.',
      finance:'수도의 호적과 토지를 정확히 관리해야 세금이 제대로 걷힌다. 한성부를 없애면 재정이 오히려 줄어든다.',
      tags:['행정기구','사법기구'],
      keys:['수도','한양','판윤','호적','토지','도로','도시','도성','소송'],
      mis:['판윤'], probKeys:['질서','불편','무너','혼란'],
      base:6, baseWhy:'6조(호조·형조)와 업무가 겹쳐 보이지만, 수도라는 특수 지역을 전담한다는 점이 고유하다.',
      counters:[
        {by:'yukjo', attack:'호적과 소송은 호조와 형조가 다루니 한성부는 필요 없다.', keys:['호적','소송'], reply:'6조는 전국을 대상으로 정책을 세우고, 한성부는 사람이 가장 많이 모인 수도 한양의 일을 현장에서 맡소. 단위와 역할이 다르오.'},
        {by:'uijeongbu', attack:'수도도 다른 고을처럼 관리하면 된다.', keys:['고을','지방','수령'], reply:'수도에는 궁궐과 관청, 많은 백성이 모여 있어 일반 고을과 규모와 성격이 다르오. 그래서 판윤이 이끄는 한성부를 따로 두었소.'},
        {by:'uigeumbu', attack:'도성의 범죄는 의금부와 형조가 맡으면 된다.', keys:['범죄','치안'], reply:'한성부의 소송은 수도의 토지·가옥 같은 생활 문제가 중심이오. 중대 범죄를 다루는 의금부와는 다르오.'}],
      closing:'도성 백성의 삶이 안정되어야 나라가 안정되옵니다.' },
    { id:'seonggyungwan', name:'성균관', hanja:'成', icon:'GraduationCap', cat:'교육', title:'성균관 대사성',
      one:'유학을 가르쳐 관리 후보를 기르는 최고 국립 교육기관',
      detail:'유생에게 유학을 가르쳐 장차 관리가 될 인재를 기르고, 문묘에서 공자 등 성현에게 제사를 지냈다.',
      status:'조선 최고의 국립 교육기관으로, 성리학 이념을 이어 갈 인재 양성의 중심이었다.',
      relation:'예조(6조)가 교육과 과거 제도를 관할하고, 성균관은 실제 교육을 담당한다. 홍문관은 왕을 자문하는 학문기관으로 성균관과 대상이 다르다.',
      problem:'성리학을 익힌 관리 후보가 길러지지 않아 장차 조정을 이끌 인재가 부족해지고, 통치 이념이 약해진다.',
      args:['나라를 이끌 관리는 하루아침에 만들어지지 않으므로 꾸준한 교육이 필요하다.','문묘 제사는 유학을 나라의 근본 이념으로 삼는다는 상징이다.','국가가 직접 인재를 기르면 관리의 수준과 공정성이 높아진다.'],
      neo:'성리학은 학문을 닦은 선비가 관리가 되어 다스리는 정치를 이상으로 한다. 성균관은 그런 선비를 기르는 곳이다.',
      finance:'인재 양성을 멈추면 당장은 돈이 줄어도, 몇 년 뒤 유능한 관리가 부족해져 더 큰 손실이 생긴다.',
      tags:['성리학적 통치이념'],
      keys:['교육','유학','유생','인재','양성','문묘','관리 후보','대사성','국립'],
      mis:['문묘','유생'], probKeys:['인재','부족','약해'],
      base:5, baseWhy:'교육은 당장 효과가 보이지 않고 예조·홍문관과 겹쳐 보이지만, 관리 후보를 기르는 국가 교육은 대체하기 어렵다.',
      counters:[
        {by:'yukjo', attack:'교육과 과거는 예조가 맡으니 성균관은 겹친다.', keys:['과거','제도'], reply:'예조는 교육과 과거 제도를 관할하는 부서이고, 성균관은 유생을 직접 가르치는 학교요. 제도를 맡는 곳과 가르치는 곳은 다르오.'},
        {by:'hongmungwan', attack:'학문 연구는 홍문관이 하니 성균관은 필요 없다.', keys:['학문','경연'], reply:'홍문관은 왕을 자문하고, 성균관은 앞으로 관리가 될 유생을 가르치오. 오늘의 왕을 돕는 일과 내일의 인재를 기르는 일은 다르오.'},
        {by:'hanseongbu', attack:'서당이나 향교에서 배우면 되지 않는가?', keys:['서당','향교','서원'], reply:'향교와 서당은 지방과 초급 교육을 맡고, 성균관은 그 위의 최고 국립 교육기관이오. 나라의 인재를 마지막까지 길러 내는 곳이오.'}],
      closing:'오늘의 학생이 내일의 조정이옵니다. 인재 기르는 일을 멈추지 마소서.' }
  ];
  // ===== 개념 사전 (11개) =====
  static CONCEPTS = [
    {name:'성리학적 통치이념', desc:'도덕과 예를 갖춘 왕과 관리가 백성을 위해 다스려야 한다는 조선의 기본 정치 이념. 왕도정치와 민본을 강조한다.', link:'성균관(유학 교육), 홍문관(경연), 사간원(간쟁)'},
    {name:'최고정무기구', desc:'나라의 중요한 정책을 심의·결정하고 관청을 총괄하는 최고 기구.', link:'의정부'},
    {name:'행정기구', desc:'결정된 정책을 실제로 집행하는 기구.', link:'6조(전국 행정), 한성부(수도 행정)'},
    {name:'사법기구', desc:'법에 따라 죄를 가리고 소송을 처리하는 기구.', link:'의금부(왕명에 따른 특별 사법), 형조(일반 사법), 한성부(수도 관련 일부 소송)'},
    {name:'언론기관(삼사)', desc:'사헌부·사간원·홍문관을 묶어 부르는 말. 왕과 관리를 비판·견제하고 자문하여 권력이 한쪽에 쏠리는 것을 막았다.', link:'사헌부, 사간원, 홍문관'},
    {name:'감찰', desc:'관리가 법과 도리를 지키는지 살피고 비리를 조사하는 일.', link:'사헌부(대상: 관리)'},
    {name:'간언', desc:'신하가 왕의 잘못이나 정책에 대해 바른말을 올리는 일. 간쟁이라고도 한다.', link:'사간원(대상: 왕)'},
    {name:'자문', desc:'왕의 물음에 지식과 학문으로 답해 판단을 돕는 일.', link:'홍문관'},
    {name:'경연', desc:'왕과 신하가 함께 유교 경전과 역사를 공부하며 정책을 논의한 자리.', link:'홍문관이 주관'},
    {name:'6조 직계제', desc:'6조가 의정부를 거치지 않고 왕에게 직접 보고하는 운영 방식. 왕권을 강화하는 운영으로, 태종·세조 때 시행되었다. 좋고 나쁨이 아니라 운영 방식의 차이다.', link:'6조, 의정부, 승정원'},
    {name:'의정부 서사제', desc:'6조의 업무를 의정부가 먼저 심의한 뒤 왕에게 올리는 운영 방식. 재상 중심의 합의를 강화하는 운영으로, 세종 때 시행되었다. 좋고 나쁨이 아니라 운영 방식의 차이다.', link:'의정부, 6조'}
  ];
  // ===== 채점 설정값 =====
  static SCORING = {
    hitMax:3, minLen:20,
    finWords:['재정','국고','겸직','절감','비용','곳간','예산','살림'], funcMax:3, funcCapSuggest:2, probMax:2, altMax:2, neoMax:1, r2Max:2, misPenalty:1,
    probWords:['지연','부정','독단','혼란','부패','마비','공백','문란','무너','끊','막히','약해','흔들','손실','새어','잘못','어려워'],
    neoWords:['성리학','유교','유학','왕도','민본','덕치','도덕','인륜','삼강','예법','수양','선비','명분','덕을'],
    contrastWords:['다르','다른일','차이','반면','구분','대상','향하','아니라','아니오','대신할수없','대신하기어렵','고유','뿐']
  };
  static QUESTIONS = ['이 기구는 어떤 일을 하는가?','없으면 국가 운영에 어떤 문제가 생기는가?','다른 기구가 이 역할을 대신할 수 있는가? 없다면 왜인가?','성리학적 통치이념과 어떤 관련이 있는가?','재정이 어려워도 유지해야 하는 이유는 무엇인가?'];
  static STEPS = ['시작','상황 소개','기구 선택','토론 준비','본 토론','연산군의 판정','결과·학습 정리'];
  static EXCHANGES = [['saganwon',0],['uigeumbu',0],['uijeongbu',0],['hongmungwan',0],['chunchugwan',0],['hanseongbu',0]];
  // ===== 둘째 논박 논박 줄기: 공격(counters[ci]) → 대응 → 재반론(re) → 재대응(fin) =====
  static THREADS = [
    {target:'uijeongbu', ci:0, re:'허나 태종과 세조 때에는 6조 직계제로도 나라가 다스려졌사옵니다. 의정부를 거치는 절차가 오히려 일을 더디게 하지 않사옵니까?', fin:'그 시기에도 의정부는 폐지되지 않았사옵니다. 운영 방식이 바뀌었을 뿐, 재상들이 합의하고 조율하는 자리는 언제나 필요하였사옵니다.'},
    {target:'yukjo', ci:0, re:'6조가 여섯으로 나뉘어 있으니 서로 일을 미루거나 다툴 수 있사옵니다. 이를 어찌 막겠사옵니까?', fin:'그 조율이 바로 의정부의 몫이옵니다. 조율하는 곳과 집행하는 곳이 함께 있어야 하니, 집행을 맡은 6조를 없앨 수는 없사옵니다.'},
    {target:'seungjeongwon', ci:0, re:'승지들이 왕명을 쥐고 있으면 오히려 권세를 부릴 염려가 있지 않사옵니까?', fin:'그러하기에 승정원일기에 모든 출납을 낱낱이 기록하여 감추지 못하게 하옵니다. 기록이 남으니 권세를 함부로 부릴 수 없사옵니다.'},
    {target:'uigeumbu', ci:0, re:'의금부 관원 대부분이 겸직이라면, 그 일을 형조 관원이 겸하여도 같지 않사옵니까?', fin:'반역과 강상죄는 왕명을 받들어 따로 다스려야 하는 중대한 일이옵니다. 일반 송사를 맡은 형조가 겸하면 백성의 송사가 밀리고, 중대 사건의 절차도 흐려지옵니다.'},
    {target:'saheonbu', ci:1, re:'감찰과 처벌이 나뉘어 있으면 같은 일을 두 번 하는 것이 아니옵니까?', fin:'살피는 눈과 벌하는 손이 나뉘어야 억울한 처벌을 막을 수 있사옵니다. 한곳이 모두 쥐면 오히려 권한이 지나치게 커지옵니다.'},
    {target:'saganwon', ci:0, re:'사헌부와 사간원은 함께 대간이라 불리고 서경도 함께 하옵니다. 하나로 합쳐도 되지 않사옵니까?', fin:'서경을 함께 하는 것은 맞사오나, 사헌부는 관리를 살피고 사간원은 전하께 간언하옵니다. 합치면 전하께 바른말을 올리는 독립된 통로가 사라지옵니다.'},
    {target:'hongmungwan', ci:0, re:'경연은 공부하는 자리일 뿐, 나랏일을 바로잡는 데에는 간쟁이 더 직접적이지 않사옵니까?', fin:'경연에서는 경전과 역사를 들어 정책을 미리 논의하옵니다. 잘못이 생기기 전에 막도록 돕는 것이니, 간쟁과 서로 보완하는 일이옵니다.'},
    {target:'chunchugwan', ci:0, re:'실록은 왕께서 승하하신 뒤에야 편찬되니, 지금의 국정에는 쓸모가 없지 않사옵니까?', fin:'기록이 남는다는 것만으로도 지금의 임금과 신하가 언행을 삼가게 되옵니다. 또한 겸직이라 아낄 비용도 거의 없사옵니다.'},
    {target:'hanseongbu', ci:0, re:'수도의 일도 결국 호조와 형조의 지시를 따르니, 한성부는 중간 단계일 뿐이 아니옵니까?', fin:'도성의 호적·토지·도로를 날마다 살피는 현장 관청이 없으면 6조의 지시도 실행될 수 없사옵니다. 판윤이 이끄는 한성부가 그 현장을 맡사옵니다.'},
    {target:'seonggyungwan', ci:0, re:'과거 시험만 공정하면 인재는 스스로 공부하여 오지 않겠사옵니까?', fin:'과거는 인재를 고르는 문이고, 성균관은 인재를 기르는 곳이옵니다. 기르지 않고 고르기만 하면 고를 인재가 줄어드옵니다.'},
    {target:'saganwon', ci:1, extra:true, re:'홍문관도 삼사로서 언론을 맡으니, 간쟁까지 맡으면 기구 하나를 줄일 수 있지 않사옵니까?', fin:'홍문관은 학문으로 자문하는 곳이라 간쟁을 전담하기 어렵사옵니다. 간쟁을 맡은 기구가 따로 있어야 언론이 굳건하옵니다.'},
    {target:'uigeumbu', ci:1, extra:true, re:'그렇다면 탄핵을 받은 관리도 형조에서 다스리면 되지 않사옵니까?', fin:'왕명을 받든 특별한 사건은 의금부가 맡아야 절차가 엄정하옵니다. 형조는 백성의 송사만으로도 이미 바쁘옵니다.'},
    {target:'uijeongbu', ci:2, extra:true, re:'합의를 내세워 재상들이 일을 미루면 어찌하겠사옵니까?', fin:'그러하기에 대간이 재상의 잘못도 탄핵하옵니다. 견제를 받으며 합의하는 것이 한 사람이 홀로 정하는 것보다 안전하옵니다.'},
    {target:'hongmungwan', ci:1, extra:true, re:'학문 기관이 둘이나 있으니 하나는 줄여도 되지 않사옵니까?', fin:'성균관은 내일의 관리를 기르고, 홍문관은 오늘의 임금을 보좌하옵니다. 둘을 합치면 어느 한쪽이 약해지옵니다.'}
  ];
  static MEMBERS = { uijeongbu:['좌의정','우의정'], yukjo:['호조 판서','형조 판서'], seungjeongwon:['좌승지','우부승지'], uigeumbu:['지의금부사','의금부 도사'], saheonbu:['집의','지평'], saganwon:['사간','정언'], hongmungwan:['부제학','교리'], chunchugwan:['편수관','기사관'], hanseongbu:['좌윤','서윤'], seonggyungwan:['사성','직강'] };
  // 혁파된 기구의 일을 넘겨받을 후보(앞에서부터, 혁파되지 않은 기구를 고른다)
  static ABSORB = {
    uijeongbu:[['yukjo','국정의 조율은 6조의 판서들이 과인에게 직접 아뢰어 정하도록 하라'],['seungjeongwon','각 조의 보고는 승정원이 모아 과인에게 올리도록 하라']],
    yukjo:[['uijeongbu','6조의 실무는 의정부가 직접 거느려 처리하도록 하라'],['hanseongbu','실무는 우선 한성부가 도성부터 맡도록 하라']],
    seungjeongwon:[['yukjo','왕명의 출납은 각 조가 직접 맡도록 하라'],['uijeongbu','왕명의 전달은 의정부가 아울러 맡도록 하라']],
    uigeumbu:[['yukjo','중죄의 심문은 형조가 아울러 맡도록 하라'],['saheonbu','관리의 중죄는 사헌부가 조사하여 아뢰도록 하라']],
    saheonbu:[['saganwon','관리의 감찰은 사간원이 아울러 맡도록 하라'],['uigeumbu','관리의 비리는 의금부가 다스리도록 하라']],
    saganwon:[['saheonbu','간쟁은 사헌부가 아울러 맡도록 하라'],['hongmungwan','간쟁은 홍문관이 경연에서 아울러 맡도록 하라']],
    hongmungwan:[['seonggyungwan','학문의 자문은 성균관이 아울러 맡도록 하라'],['chunchugwan','궁중 서적의 관리는 춘추관이 맡도록 하라'],['saganwon','경연의 일은 사간원이 아울러 맡도록 하라']],
    chunchugwan:[['seungjeongwon','시정의 기록은 승정원이 아울러 맡도록 하라'],['hongmungwan','국사의 편찬은 홍문관이 맡도록 하라']],
    hanseongbu:[['yukjo','도성의 일은 호조와 형조가 나누어 맡도록 하라'],['uijeongbu','도성의 일은 의정부가 직접 살피도록 하라']],
    seonggyungwan:[['yukjo','유생의 교육은 예조가 아울러 맡도록 하라'],['hongmungwan','유생의 교육은 홍문관이 아울러 맡도록 하라']]
  };
  static KING_MOD = ['양쪽의 말에 모두 일리가 있다. 다음 논박을 들어 보겠다.','겹친다는 말과 다르다는 말을 잘 새겨 두겠다. 이어서 아뢰라.','논박이 날카롭구나. 다음은 누구인가?','근거가 분명해야 과인이 저울질할 수 있다. 계속하라.','과인은 어느 편도 들지 않는다. 오직 근거를 듣겠다. 다음.','곳간은 비어 가는데 말은 넘치는구나. 짧고 분명하게 아뢰라.','허허, 서로 물러서지 않는구나. 그래야 진실이 드러나는 법이다.','지금까지의 말을 권점부에 적어 두어라. 다음 논박이다.','이름이 다르다고 하는 일까지 다른 것은 아니다. 다음은 그 점을 따져 보라.','과인의 귀는 둘이다. 공격하는 말도, 막는 말도 모두 듣겠다.'];
  static KING_WEAK = ['답이 막연하구나. 무엇이 다른지는 밝히지 못하였다.','그것으로는 부족하다. 다른 기구와의 차이를 들지 않았다.','과인이 듣고자 한 것은 그 관청만의 소임이다. 답이 흐릿하구나.','오래 일해 왔다는 것만으로는 남겨 둘 까닭이 되지 못한다.'];
  static KING_R1 = ['{tn} 아뢰라.','다음은 {n}이다. {tn} 나서라.','{n}의 말을 들어 보겠다.','{tn} 그 쓰임을 밝혀 보라.','{tn} 어찌하여 {n}이 있어야 하는지 아뢰라.'];
  static KING_R3 = ['{tn} 마지막으로 아뢰라.','{n}의 결언을 듣겠다.','{tn} 짧게 마무리하라.','{tn} 남길 말이 있으면 하라.'];
  // ===== 오늘날 대한민국 정치기구에 빗댄 예시(이해를 돕는 비유) =====
  static MODERN = {
    uijeongbu:{like:'국무총리와 국무회의', same:'여러 부처의 일을 한자리에서 심의·조율하고, 최고 책임자(조선은 왕, 오늘날은 대통령)를 보좌한다.', diff:'국무회의는 헌법에 따라 대통령이 의장을 맡고 국무위원들이 심의한다. 의정부는 3정승의 합의가 중심이었다.'},
    yukjo:{like:'정부의 행정 각부(기획재정부·국방부·법무부 등)', same:'분야별로 나뉘어 세금·군사·법·교육 같은 실제 행정을 집행한다. 호조≈기획재정부, 병조≈국방부, 형조≈법무부, 예조≈교육부·외교부, 공조≈국토교통부, 이조≈인사혁신처로 떠올리면 쉽다.', diff:'오늘날 부처는 훨씬 많이 나뉘어 있고, 국회가 만든 법률과 국회의 감시를 받는다.'},
    seungjeongwon:{like:'대통령비서실', same:'최고 권력자의 명령과 각 부처의 보고가 오가는 통로를 관리하고, 그 기록을 남긴다.', diff:'대통령비서실은 정책 보좌 기능도 크며, 오늘날의 기록은 대통령기록물법에 따라 보존·공개된다.'},
    uigeumbu:{like:'특별검사(특검)·고위공직자범죄수사처', same:'일반 사건과 구분되는 특별하고 중대한 사건을 따로 맡아 수사한다.', diff:'오늘날은 수사와 재판이 나뉘어 있고, 재판은 독립된 법원이 맡는다. 의금부는 왕명에 따라 심문과 처벌까지 맡았다.'},
    saheonbu:{like:'감사원(공무원 직무 감찰)·국민권익위원회', same:'공무원이 법과 규정을 지키는지 살피고 비리를 찾아내 바로잡는다.', diff:'사헌부는 풍속 교정과 관리 임명 동의(서경)까지 맡았다. 오늘날 고위직 임명 검증은 국회 인사청문회가 맡는다.'},
    saganwon:{like:'국회의 정부 견제 기능(대정부 질문 등)과 언론', same:'최고 권력자의 잘못된 결정이나 정책을 공개적으로 비판하고 바로잡도록 요구한다.', diff:'국회의원은 국민이 선거로 뽑고 언론은 정부 밖에 있다. 사간원 관리는 왕이 임명한 신하였다.'},
    hongmungwan:{like:'대통령 자문위원회·국책 연구기관·국회도서관', same:'자료와 학문적 연구를 바탕으로 최고 권력자의 정책 판단을 돕는다.', diff:'홍문관은 삼사로서 비판(언론) 기능도 맡았고, 왕과 신하가 함께 공부하는 경연을 주관했다.'},
    chunchugwan:{like:'국가기록원(대통령기록관)', same:'나라 운영의 기록을 모으고 보존해 뒷날 돌아볼 수 있게 한다.', diff:'실록은 왕이 죽은 뒤 편찬했고 왕도 함부로 볼 수 없었다. 오늘날 기록은 법에 따라 공개 시기가 정해진다. (옛 청와대 기자회견장 이름도 ‘춘추관’이었다.)'},
    hanseongbu:{like:'서울특별시청', same:'수도의 주민 등록·토지·도로·도시 관리를 전담한다.', diff:'서울시장은 시민이 선거로 뽑는다. 한성부 판윤은 왕이 임명했고, 수도의 일부 소송도 맡았다.'},
    seonggyungwan:{like:'국립대학교·국가공무원인재개발원', same:'국가가 직접 장래의 인재를 가르치고 길러 낸다.', diff:'성균관은 유학을 중심으로 가르치고 문묘 제사도 지냈다. 오늘날 대학은 다양한 학문을 가르치고, 공직은 공개 시험 등으로 뽑는다.'}
  };
  static { this.ORGS.forEach(o=>{ o.modern=this.MODERN[o.id]; }); }
  // ===== 학습목표 2 점검: 정치 제도는 시대적 맥락과 정치 상황에 따라 형성·변화한다 =====
  static GOALQ = [
    {box:'태종: 6조가 의정부를 거치지 않고 왕에게 직접 보고하게 함 → 세종: 6조의 일을 의정부가 먼저 심의한 뒤 왕에게 올리게 함 → 세조: 다시 6조가 왕에게 직접 보고하게 함', q:'자료에 나타난 정치 운영 방식의 변화를 가장 잘 설명한 것은?',
      opts:['왕권을 굳혀야 할 때는 6조 직계제를, 왕권이 안정되어 재상과의 합의를 중시할 때는 의정부 서사제를 택했다.','의정부가 폐지되었다가 세종 때 새로 설치되었다.','사간원의 간쟁이 강해지면서 6조가 폐지되었다.','한 번 정한 제도가 끝까지 바뀌지 않고 그대로 유지되었다.'], ans:0,
      why:'태종·세조는 힘으로 왕위에 올라 왕권을 굳힐 필요가 컸기에 6조 직계제를, 세종은 안정된 왕권 위에서 재상의 합의를 살리는 의정부 서사제를 시행했다. 같은 기구라도 정치 상황에 따라 운영 방식이 달라졌다.'},
    {box:'연산군은 1504년 무렵 바른말을 올리는 사간원을 없애고 경연을 중단했다. 1506년 중종반정으로 연산군이 쫓겨난 뒤 이 기구들은 다시 복구되었다.', q:'이 사례에서 알 수 있는 사실로 가장 적절한 것은?',
      opts:['정치 기구의 존폐는 왕과 신하의 힘 관계 같은 정치 상황에 따라 달라질 수 있다.','사간원은 조선 건국부터 멸망까지 한 번도 바뀌지 않았다.','경연은 왕권을 강화하려고 만든 제도였다.','중종반정 이후 왕을 견제하는 기구는 모두 폐지되었다.'], ans:0,
      why:'왕을 견제하는 기구는 폭정을 펴려는 왕에게 걸림돌이었기에 폐지되었고, 정치 상황이 바뀌자(중종반정) 다시 살아났다. 제도는 정치 상황과 함께 움직인다.'},
    {box:'비변사는 16세기 초 왜구와 여진의 침입에 대비하려고 만든 임시 회의 기구였다. 임진왜란을 거치며 국방뿐 아니라 나랏일 전반을 다루는 최고 기구로 커졌고, 그만큼 의정부의 기능은 약해졌다. 19세기 흥선 대원군은 비변사를 축소·폐지하고 의정부의 기능을 되살렸다.', q:'비변사의 변화를 설명한 것으로 옳지 않은 것은?',
      opts:['처음부터 나라의 최고 정무기구로 만들어졌다.','외적의 침입이라는 시대 상황 속에서 만들어졌다.','전쟁을 겪으며 기능과 위상이 커졌다.','비변사가 커지면서 의정부의 위상은 약해졌다.'], ans:0,
      why:'비변사는 임시 국방 회의 기구로 출발했다. 전쟁이라는 시대적 맥락이 기구를 만들고 키웠으며, 정치 상황이 바뀌자 다시 축소되었다.'},
    {box:'세조는 집현전 출신 학자들이 단종 복위를 꾀한 일을 계기로 집현전을 없앴다. 성종 때에는 홍문관이 집현전의 기능을 이어받아 경연과 언론을 맡게 되었다.', q:'이 자료를 바탕으로 추론한 내용으로 가장 적절한 것은?',
      opts:['비슷한 성격의 기구도 정치적 필요에 따라 폐지되거나 다른 기구로 기능이 이어졌다.','홍문관은 집현전과 아무 관련 없이 새로 만들어졌다.','세조는 학문 기구를 강화하려고 집현전을 키웠다.','성종 때 언론 기능은 모두 사라졌다.'], ans:0,
      why:'집현전은 정치적 사건으로 폐지되었지만, 학문 연구·경연이라는 필요는 남아 있었기에 성종 때 홍문관이 그 기능을 이었다. 기능에 대한 필요와 정치 상황이 함께 제도를 만든다.'}
  ];
  // ===== 교지(판정문)용 문구 =====
  static EDICT = {
    uijeongbu:{why:'6조가 실무를 맡고 있으니 6조 직계제로도 나랏일을 처리할 수 있다는 논박이 컸고', merge:'그 맡던 일은 6조가 과인에게 직접 아뢰도록 하라'},
    yukjo:{why:'의정부가 그 일을 직접 거느리면 된다는 논박이 있었고', merge:'그 맡던 일은 의정부가 직접 거느려 처리하도록 하라'},
    seungjeongwon:{why:'각 조가 직접 아뢰면 왕명 출납을 따로 둘 까닭이 없다는 논박이 있었고', merge:'왕명의 출납은 각 조가 직접 맡도록 하라'},
    uigeumbu:{why:'형조가 이미 법률과 송사를 맡고 있어 그 일을 아우를 수 있다는 논박이 거듭되었고', merge:'중죄의 심문은 형조가 아울러 맡도록 하라'},
    saheonbu:{why:'사간원과 더불어 대간을 이루니 그 일을 함께 맡을 수 있다는 논박이 있었고', merge:'관리의 감찰은 사간원과 의금부가 나누어 맡도록 하라'},
    saganwon:{why:'사헌부와 홍문관이 이미 언론을 맡고 있어 간쟁을 아우를 수 있다는 논박이 있었고', merge:'간쟁은 사헌부와 홍문관이 나누어 맡도록 하라'},
    hongmungwan:{why:'사간원이 바른말을 올리고 성균관이 학문을 맡으니 그 일이 겹친다는 논박이 있었고', merge:'궁중 서적은 춘추관이, 학문의 자문은 성균관이 나누어 맡도록 하라'},
    chunchugwan:{why:'승정원일기가 이미 날마다의 일을 적고 있어 기록이 겹친다는 논박이 있었고', merge:'시정의 기록은 승정원이 아울러 맡도록 하라'},
    hanseongbu:{why:'호조와 형조가 호적과 송사를 이미 다스린다는 논박이 있었고', merge:'도성의 일은 호조와 형조가 나누어 맡도록 하라'},
    seonggyungwan:{why:'예조가 교육과 과거를 맡고 있어 그 일이 겹친다는 논박이 있었고', merge:'유생의 교육은 예조가 아울러 맡도록 하라'}
  };

  logRef = React.createRef();
  gid = 0;
  state = this.fresh();

  fresh(extra) {
    return { screen:0, maxStep:0, mode:null, teams:[], activeTeam:0, pending:null, prepTeam:0, prepTab:'A',
      timeLeft:this.prepSecs(), timerOn:false, timeUp:false, roundLeft:0, roundOn:false, roundUp:false, inbox:[], typing:null, thinking:null, autoPaused:false, showDetail:false, council:null, councilUsed:{}, showHints:false, quiz:{}, events:[], spk:{}, missionView:null, round:1, turnIdx:0, log:[], drafts:[],
      showScale:false, resultTeam:0, modalOrg:null, preview:false, previewTab:'org', conceptQ:'', confirmReset:false, pendingMode:null,
      reflection:'', script:null, gq:{}, essay:{}, essayOpen:{}, narrow: typeof window!=='undefined' && window.innerWidth<820, ...(extra||{}) };
  }
  prepSecs(){ return Math.max(1, Number(this.props && this.props.prepMinutes) || 10) * 60; }
  roundSecs(r){ const p=this.props||{}; const v=[0, p.r1Minutes??6, p.r2Minutes??8, p.r3Minutes??3][r]; return Math.max(1, Number(v)||3) * 60; }
  speedF(){ const m={'느리게':1.5,'보통':1,'빠르게':0.45}; return m[this.props && this.props.aiSpeed] || 1; }
  readGap(t){ return Math.min(9000, Math.max(2600, String(t||'').length*55)) * this.speedF(); }
  // 자동 진행 대표의 말: '왕'을 '전하'로, 문장 끝을 조선 어투로
  say(t){ return this.joseon(String(t||'').replace(/(^|[\s(“"])왕(에게|께)(?=\s)/g,'$1전하께').replace(/(^|[\s(“"])왕의(?=\s)/g,'$1전하의').replace(/(^|[\s(“"])왕을(?=\s)/g,'$1전하를').replace(/(^|[\s(“"])왕이(?=\s)/g,'$1전하께서').replace(/(^|[\s(“"])왕은(?=\s)/g,'$1전하께서는')); }
  newTeam(name){ return { name, org:null, ans:{q1:'',q2:'',q3:'',q4:'',q5:''}, sugg:false, speech:'', r1:'', r3:'', r2:null }; }

  // 타이머·자동 진행은 lifecycle에 의존하지 않고 interval로 구동한다(자동 진행 멈춤 버그 수정).
  ensureTimers(){
    if(typeof window==='undefined') return;
    if(this.iv && this.ivOwner===this) return;
    clearInterval(this.iv); clearInterval(this.iv2); if(this.onResize) window.removeEventListener('resize',this.onResize);
    this.ivOwner=this;
    this.onResize=()=>{ const n=window.innerWidth<820; if(n!==this.state.narrow) this.setState({narrow:n}); };
    window.addEventListener('resize',this.onResize);
    this.iv=setInterval(()=>{ try{ this.tickSec(); }catch(e){ console.error(e); } },1000);
    this.iv2=setInterval(()=>{ try{ this.tickAuto(); }catch(e){ console.error(e); } },200);
  }
  componentDidMount(){ this.ensureTimers(); }
  componentWillUnmount(){ window.removeEventListener('resize',this.onResize); clearInterval(this.iv); clearInterval(this.iv2); this.iv=null; if(window.GugakBGM) window.GugakBGM.stop(); }
  tickSec(){
    this.setState(s=>{ const p={};
      if(s.council){ const l=s.council.left-1; if(l<=0){ p.council=null; p.autoPaused=false; p.roundOn=s.roundLeft>0; p.log=[...s.log,{kind:'king', text:'숙의를 마쳤으면 이어서 아뢰라.'}]; } else p.council={...s.council, left:l}; return p; }
      if(s.timerOn && s.timeLeft>0){ p.timeLeft=s.timeLeft-1; if(p.timeLeft===0){ p.timerOn=false; p.timeUp=true; } }
      if(s.screen===4 && s.roundOn && s.roundLeft>0){ p.roundLeft=s.roundLeft-1; if(p.roundLeft===0){ p.roundOn=false; p.roundUp=true; p.log=[...s.log,{kind:'king', text:'이번 차례의 제한 시간이 다 되었다. 남은 발언은 짧게 마무리하라.'}]; } }
      return Object.keys(p).length ? p : null; });
  }
  // 자동 진행: 생각(잠시 멈춤) → 한 글자씩 말하기 → 읽을 시간 → 다음 발언
  nextAutoEntry(st){
    if(st.inbox && st.inbox.length) return { entry:st.inbox[0], inbox:true };
    const t=this.queue(st.round, st)[st.turnIdx];
    if(t && t.kind==='auto') return { entry:t.entries[0], inbox:false };
    return null;
  }
  // ===== 음성 낭독 =====
  // 남성 한국어 음성을 우선 고르고, 없으면 낮은 음높이로 근엄하게 만든다. 기구마다 음높이·속도를 달리한다.
  koVoices(){
    const all=(window.speechSynthesis.getVoices()||[]).filter(x=>/^ko/i.test(x.lang)||/korean|한국/i.test(x.name));
    const male=all.filter(x=>/injoon|hyunsu|minsang|jeonghun|bongjin|gookmin|seoyeon_m|male|남성|남자/i.test(x.name));
    return { male, all };
  }
  isMobile(){ return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1); }
  // 모바일은 첫 음성을 반드시 사용자 터치 안에서 내야 이후 자동 낭독이 허용된다.
  unlockTts(){
    const ss=window.speechSynthesis; if(!ss) return;
    try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){}
    try{ ss.cancel(); ss.resume(); const u=new SpeechSynthesisUtterance('음성을 켭니다'); u.lang='ko-KR'; u.volume=1; u.rate=1; u.pitch=1;
      const v=this.koVoices().all[0]; if(v) u.voice=v; ss.speak(u); this.ttsUnlocked=true; }catch(e){}
    if(!this.voiceHook){ this.voiceHook=true; try{ ss.addEventListener ? ss.addEventListener('voiceschanged',()=>{}) : (ss.onvoiceschanged=()=>{}); }catch(e){} }
  }
  splitSpeech(t){ const parts=(t.match(/[^.!?。…]+[.!?。…]*/g)||[t]).map(x=>x.trim()).filter(Boolean); const out=[]; let cur='';
    parts.forEach(p=>{ if((cur+' '+p).length>110 && cur){ out.push(cur); cur=p; } else cur=cur?cur+' '+p:p; }); if(cur) out.push(cur); return out; }
  speak(e){
    if(!this.tts || typeof window==='undefined' || !window.speechSynthesis || !e || e.kind==='player') return;
    try{ const ss=window.speechSynthesis; const mob=this.isMobile();
      if(ss.speaking||ss.pending) ss.cancel();
      const txt=String(e.text).replace(/[“”"]/g,'').replace(/\([^)]*\)/g,'');
      const u=new SpeechSynthesisUtterance(txt); u.lang='ko-KR';
      const {male,all}=this.koVoices(); const oi=e.org?this.constructor.ORGS.findIndex(o=>o.id===e.org):-1;
      const pool = male.length ? male : all;
      if(pool.length) u.voice = e.kind==='king' ? pool[0] : pool[(oi+1)%pool.length];
      // 기구별 개성: 의정부(느리고 묵직), 6조(실무적·빠름), 승정원(또렷), 의금부(낮고 엄함), 사헌부(단호), 사간원(힘찬 간언), 홍문관(학자풍), 춘추관(차분), 한성부(소탈), 성균관(온화)
      const PM=[0.72,0.88,0.95,0.6,0.8,0.9,0.84,0.78,0.92,0.86], PF=[0.22,0.38,0.45,0.08,0.3,0.42,0.33,0.26,0.4,0.36], R=[0.82,1.05,0.98,0.8,0.95,1.02,0.88,0.86,1.0,0.9];
      const k=oi<0?0:oi;
      u.pitch = e.kind==='king' ? (male.length?0.55:0.02) : (male.length?PM[k]:PF[k]);
      u.rate = (e.kind==='king' ? 0.74 : R[k]) / Math.max(.6,this.speedF());
      u.volume = 1;
      // 모바일 엔진은 음높이 0.5 미만·긴 문장에서 소리를 내지 않거나 중간에 끊긴다 → 범위를 좁히고 문장 단위로 나눠 읽는다.
      if(mob){ u.pitch=Math.max(0.6,Math.min(1.6,u.pitch)); u.rate=Math.max(0.7,Math.min(1.5,u.rate)); }
      const chunks = mob ? this.splitSpeech(txt) : [txt];
      const id=(this.speakId=(this.speakId||0)+1);
      const utts=chunks.map((c,i)=>{ const x=new SpeechSynthesisUtterance(c); x.lang=u.lang; if(u.voice) x.voice=u.voice; x.pitch=u.pitch; x.rate=u.rate; x.volume=1;
        x.onend=()=>{ if(i===chunks.length-1 && this.speakId===id) this.speaking=false; }; x.onerror=()=>{ if(this.speakId===id) this.speaking=false; }; return x; });
      this.speaking=true;
      const go=()=>{ try{ ss.resume(); utts.forEach(x=>ss.speak(x)); }catch(_){ this.speaking=false; } };
      if(mob) go(); else setTimeout(go,80);
    }catch(err){ this.speaking=false; }
  }
  pushKing(text){ const e={kind:'king', text}; this.speak(e); return e; }
  stopSpeak(){ this.speaking=false; this.speakId=(this.speakId||0)+1; try{ window.speechSynthesis && window.speechSynthesis.cancel(); }catch(e){} }
  toggleTts(){ this.tts=!this.tts; if(!this.tts) this.stopSpeak(); else { try{ window.speechSynthesis.getVoices(); }catch(e){} this.unlockTts(); } this.forceUpdate(); }
  // ===== 숙의(타임) =====
  openCouncil(ti){
    const s=this.state, used=(s.councilUsed||{})[ti]||0, max=Math.max(0,Number(this.props&&this.props.councilMax)||2);
    if(used>=max || s.council) return;
    const secs=Math.max(15,Number(this.props&&this.props.councilSeconds)||60);
    this.stopSpeak();
    const o=this.org(s.teams[ti].org), M=this.constructor.MEMBERS[o.id]||['낭관','좌랑'];
    const kl=this.pushKing(`${o.title}${this.josa(o.title,'이','가')} 숙의를 청하니, 잠시 기다리겠노라.`);
    this.setState(st=>({ council:{team:ti, left:secs, n:used+1, asked:0, depth:{}, draft:'', chat:[{who:M[0], text:`대표 영감, 무엇을 의논하시렵니까? 우리 관청이 하는 일, 없어지면 생길 문제, 다른 기구와의 차이, 성리학과의 관련, 재정 문제 가운데 무엇이든 물어 주시옵소서.`}]},
      councilUsed:{...(st.councilUsed||{}), [ti]:used+1}, roundOn:false, autoPaused:true, log:[...st.log, kl] }));
  }
  kbAnswer(q, own){
    const C=this.constructor; const stop=new Set(['무엇','무슨','어떤','어떻게','어느','우리','기구','관청','대표','그리고','하는','있는','차이','다른','같은','대해','대하여','알려','주시오','주세요','설명','뭐야','뭔가','무엇인가','무엇이오','인가','점은','점이']);
    const tok=String(q).split(/[^가-힣A-Za-z0-9]+/).map(w=>w.replace(/(이란|란|에서|으로서|으로|로서|로|은|는|이|가|을|를|과|와|의|에|도|만|하고|이랑|랑|인가요|인가|인지|입니까|이오|요)$/,'')).filter(w=>w.length>=2 && !stop.has(w));
    if(!tok.length) return null;
    const pool=[]; const add=(t,w)=>String(t||'').split(/(?<=[.!?])\s+/).forEach(x=>{ x=x.trim(); if(x) pool.push({x,w}); });
    C.ORGS.forEach(o=>{ const w=o.id===own.id?1.3:1; [o.one,o.detail,o.status,o.relation,o.problem,o.neo,o.finance,...o.args].forEach(t=>add(t,w)); o.counters.forEach(c=>add(c.reply,w*1.2)); });
    C.CONCEPTS.forEach(c=>add(c.name+'은 '+c.desc,1.1));
    const wantsDiff=/차이|다르|다른|구분|비교/.test(q);
    let best=null;
    pool.forEach(p=>{ let sc=0, hit=0; tok.forEach(t=>{ if(this.has(p.x,t)){ sc+= t.length>=3?1.6:1; hit++; } }); if(wantsDiff && /다르|차이|반면|구분|이고,/.test(p.x)) sc+=0.8; sc*=p.w; if(hit && (!best||sc>best.sc)) best={...p,sc,hit}; });
    if(!best || best.hit<Math.min(2,tok.length)) return null;
    return best.x;
  }
  // ===== 숙의: 질문에 등장한 기구·개념·의도를 읽어 그 질문에 맞는 답을 만든다 =====
  mentions(q,x){ return this.alias(x).some(a=>this.has(q,a)); }
  first(t){ return (String(t||'').split(/(?<=[.!?])\s+/)[0]||'').trim(); }
  attackersOf(x){ return [...new Set(x.counters.map(k=>this.org(k.by).name))].join(', '); }
  allyAdvice(x,o){ const J=(w,a,b)=>w+this.josa(w,a,b);
    return `${J(x.name,'을','를')} 살리려면, 둘째 논박의 우리 차례에 ‘옹호’를 골라 ${J(x.name,'을','를')} 지목하시옵소서. 옹호를 받은 기구에는 존속 권점(○)이 하나 더해지옵니다. 옹호할 때는 ${x.name}만의 일(${x.keys.slice(0,3).join('·')})과, 없어지면 생길 일 — ${this.first(x.problem)} — 을 짚으면 힘이 실리옵니다. ${J(x.name,'을','를')} 공격해 올 만한 곳은 ${this.attackersOf(x)}이니, 그들과 무엇이 다른지도 함께 말씀하시지요. 물론 우리 ${o.name}도 살아남아야 비밀 어명을 이루옵니다.`; }
  toppleAdvice(x,o){ const J=(w,a,b)=>w+this.josa(w,a,b); const k=x.counters.find(c=>c.by===o.id)||x.counters[0], bn=this.org(k.by).name;
    return `${J(x.name,'은','는')} ${x.one}이옵니다. 가장 약한 고리는 ‘${J(bn,'과','와')} 기능이 겹친다’는 점이옵니다. 곧 “${k.attack}”라는 논리이옵니다. 둘째 논박에서 ‘반박’을 골라 ${J(x.name,'을','를')} 지목하되, 겹치는 기구 이름(${bn})과 겹치는 일을 반드시 함께 넣어야 혁파 권점(●●)에 오르옵니다. 다만 그쪽은 “${this.first(k.reply)}” 하고 맞설 것이니, 그다음 수까지 준비하시옵소서.`; }
  diffAdvice(o,x){ const J=(w,a,b)=>w+this.josa(w,a,b); const k1=o.counters.find(c=>c.by===x.id), k2=x.counters.find(c=>c.by===o.id);
    let a=`저희 ${J(o.name,'은','는')} ${o.one}이고, ${J(x.name,'은','는')} ${x.one}이옵니다.`;
    if(k1) a+=` ${J(x.name,'이','가')} 우리 일을 대신하겠다고 나오면 이렇게 가를 수 있사옵니다: “${k1.reply}”`;
    if(k2) a+=` 반대로 우리가 ${x.name}의 일을 넘본다는 말에는 그쪽이 “${this.first(k2.reply)}” 하고 답할 것이옵니다.`;
    if(!k1 && !k2){ const rel=[o.relation,x.relation].find(r=>this.mentions(r,x)||this.mentions(r,o));
      a+= rel ? ` ${rel}` : ` 두 기구는 맡은 일이 크게 겹치지 않아 서로를 공격할 근거는 약하옵니다. ‘${o.keys[0]}’과 ‘${x.keys[0]}’, 곧 무엇을 대상으로 일하는지를 견주어 보시지요.`; }
    return a; }
  missionAdvice(t,o){ const C=this.constructor, m=t.mission; if(!m) return '비밀 어명은 토론이 시작되면 내려지옵니다.';
    const mo=m.org?this.org(m.org):null, head=`대표 영감께 내려진 비밀 어명은 “${this.missionText(m)}”이옵니다. `;
    if(m.type==='ally') return head+this.allyAdvice(mo,o);
    if(m.type==='topple') return head+'혁파는 혁파 지수(●−○)가 큰 세 곳에 내려지옵니다. '+this.toppleAdvice(mo,o);
    if(m.type==='persuade'){ const tg=C.ORGS.filter(x=>x.counters.some(k=>k.by===o.id)).map(x=>x.name);
      return head+`둘째 논박의 우리 차례에 ‘반박’을 고르고, 실제로 우리와 기능이 겹치는 기구를 지목해 그 기구 이름과 겹치는 일을 넣어 20자 넘게 말씀하시면 전하께서 동의하시옵니다. 우리 ${o.name}${this.josa(o.name,'이','가')} 근거를 들어 반박할 수 있는 곳은 ${tg.join(', ')||'자료에 뚜렷하지 않으니 기능이 가까운 곳'}이옵니다.`; }
    return head+`존속 권점 ○가 7개 넘게 필요하옵니다. 진언·결언에 ① 고유한 일(${o.keys.slice(0,3).join('·')}) ② 없을 때 생길 문제 ③ 다른 기구와의 차이(“~와 달리”) ④ 성리학이나 재정과의 연결을 모두 담고, 둘째 논박에서 지적을 받으면 차이를 들어 답하시옵소서.`; }
  councilRule(q,o,t,c){
    const C=this.constructor, J=(w,a,b)=>w+this.josa(w,a,b), has=re=>re.test(q), d=k=>(c.depth[k]||0);
    const cp=C.CONCEPTS.find(k=>this.has(q,k.name.replace(/\(.*\)/,''))) || (this.has(q,'삼사')?C.CONCEPTS[4]:null) || (this.has(q,'간쟁')?C.CONCEPTS[6]:null);
    const qx=cp ? this.norm(q).replace(this.norm(cp.name.replace(/\(.*\)/,'')),'') : q;
    const selfNamed=this.mentions(qx,o);
    let xs=C.ORGS.filter(x=>x.id!==o.id && this.mentions(qx,x));
    const I={ diff:has(/차이|다르|다른|구분|비교|겹치|중복|대신/), atk:has(/공격|반박|약점|허점|혁파시|없애려면|무너|떨어뜨|깎/), ally:has(/함께|같이|살리|살아남|도와|돕|옹호|지키|편들|동맹/),
      func:has(/무슨\s*일|무엇을\s*하|하는\s*일|역할|기능|맡|뭐\s*하|어떤\s*곳|어떤\s*기구|뭐야|무엇인/), prob:has(/없으면|없어지|폐지|사라지|혁파되면|곤란|문제/), neo:has(/성리학|유교|유학|이념|왕도|민본|덕치|명분/),
      fin:has(/재정|돈|비용|국고|절감|겸직|아끼|예산|살림/), modern:has(/오늘날|현대|요즘|지금으로|대한민국|현재|비유/), who:has(/누가|어느\s*기구가|어떤\s*기구가|나설/), mission:has(/미션|비밀|어명|이기려면|승리/),
      how:has(/어떻게|뭐라고|무엇을\s*말|전략|방법|요령|팁|해야/), hist:has(/태종|세종|세조|성종|연산군|중종|직계제|서사제|역사|실제로|시대/) };
    const m=t.mission||{}, mo=m.org?this.org(m.org):null;
    if(xs.length>=2 && selfNamed) xs=[o,...xs];
    if(xs.length===1 && selfNamed && !I.ally && !I.atk) return {key:'o-'+xs[0].id, text:this.diffAdvice(o,xs[0])};
    if(xs.length>=2){ const [x,y]=xs; const k=x.counters.find(z=>z.by===y.id)||y.counters.find(z=>z.by===x.id);
      return {key:'cmp', text: xs.slice(0,3).map(z=>`${J(z.name,'은','는')} ${z.one}이옵니다.`).join(' ')+(k?` 둘이 겹친다는 말에는 이렇게 가를 수 있사옵니다: “${k.reply}”`:' 두 기구는 일하는 대상과 범위가 서로 달라, 겹친다고 몰아붙이기는 어렵사옵니다.')}; }
    if(xs.length===1){ const x=xs[0], key='o-'+x.id, isM=mo&&mo.id===x.id; let a;
      if(I.ally || (isM&&m.type==='ally'&&!I.atk&&!I.func&&!I.diff)) a=this.allyAdvice(x,o);
      else if(I.atk || (isM&&m.type==='topple'&&!I.func&&!I.diff)) a=this.toppleAdvice(x,o);
      else if(I.diff) a=this.diffAdvice(o,x);
      else if(I.modern) a=`${J(x.name,'은','는')} 오늘날로 치면 ${x.modern.like}에 가깝사옵니다. ${x.modern.same} 다만 ${x.modern.diff}`;
      else if(I.prob){ const ab=(C.ABSORB[x.id]||[])[0]; a=`${J(x.name,'이','가')} 없어지면 ${x.problem}`+(ab?` 혁파된다면 그 일은 ${this.org(ab[0]).name} 쪽으로 넘어갈 공산이 크옵니다.`:''); }
      else if(I.neo) a=`${x.name}의 경우, ${x.neo}`; else if(I.fin) a=`${x.name}의 경우, ${x.finance}`;
      else if(I.who) a=`${J(x.name,'을','를')} 공격해 올 만한 곳은 ${this.attackersOf(x)}이옵니다. `+x.counters.map(k=>`${this.org(k.by).name}: “${k.attack}”`).join(' ');
      else if(I.hist) a=`${x.name}의 위상은 이러하였사옵니다. ${x.status}`;
      else { a = d(key)===0 ? `${J(x.name,'은','는')} ${x.one}이옵니다. ${x.detail}` : `${x.status} ${x.relation}`;
        if(d(key)===0 && o.counters.some(z=>z.by===x.id)) a+=` 그리고 ${J(x.name,'은','는')} 우리 일과 겹친다며 공격해 올 수 있는 곳이니 눈여겨보시옵소서.`; }
      if(isM && !I.ally && !I.atk && !I.mission) a+= m.type==='ally' ? ' 이 기구는 비밀 어명에서 함께 살아남아야 할 곳이니, 옹호할 방법도 물어 주시옵소서.' : (m.type==='topple' ? ' 이 기구는 비밀 어명에서 혁파되게 해야 할 곳이니, 약점도 물어 주시옵소서.' : '');
      return {key, text:a}; }
    if(I.mission || (I.how && has(/이기|미션|어명/))) return {key:'mis', text:this.missionAdvice(t,o)};
    if(cp && !I.prob) return {key:'cp', text:`${cp.name}${this.josa(cp.name.replace(/\(.*\)/,''),'이란','란')} ${cp.desc} 관련 기구: ${cp.link}.`};
    if(I.who || I.diff){ const n=d('who');
      if(n===0) return {key:'who', text:`우리 일을 대신하겠다고 나설 만한 곳은 ${this.attackersOf(o)}이옵니다. `+o.counters.map(k=>`${this.org(k.by).name}${this.josa(this.org(k.by).name,'은','는')} “${k.attack}” 하고 나올 수 있사옵니다.`).join(' ')+' 어느 기구와의 차이가 궁금한지 이름을 들어 물어 주시면 답을 함께 세우겠사옵니다.'};
      const k=o.counters[(n-1)%o.counters.length]; return {key:'who', text:`${this.org(k.by).name}의 공격에는 이렇게 맞서시옵소서: “${k.reply}”`}; }
    if(I.modern) return {key:'mod', text:`우리 ${J(o.name,'은','는')} 오늘날로 치면 ${o.modern.like}에 가깝사옵니다. ${o.modern.same} 다만 ${o.modern.diff}`};
    if(I.hist) return {key:'hist', text:`${o.status}`+(has(/직계제|서사제|태종|세종|세조/)?` ${C.CONCEPTS[9].desc} ${C.CONCEPTS[10].desc}`:'')};
    if(I.prob) return {key:'prob', text: d('prob')===0 ? `우리가 없어지면 ${o.problem}` : `${o.args[d('prob')%o.args.length]} 그러니 우리가 사라지면 그 빈자리를 메울 곳이 없사옵니다.`};
    if(I.neo) return {key:'neo', text:o.neo};
    if(I.fin) return {key:'fin', text:o.finance};
    if(I.func){ const n=d('func'); return {key:'func', text: n===0 ? o.detail : n===1 ? `${o.status} 우리 일을 드러내는 낱말은 ${o.keys.slice(0,5).join('·')}이옵니다.` : o.args.join(' ')}; }
    if(I.how){ const r=this.state.round||1;
      return {key:'how', text: r===1 ? `첫째 진언에서는 ① 우리만의 일(${o.keys.slice(0,3).join('·')}) ② 없을 때 생길 문제 ③ 대신하겠다고 나설 기구(${this.attackersOf(o)})와의 차이 ④ 성리학이나 재정과의 연결, 이 넷을 담으시면 존속 권점이 고루 쌓이옵니다.`
        : r===2 ? '둘째 논박에서 공격을 받으면 “그 기구는 ○○을 대상으로 하고, 저희는 △△을 대상으로 하옵니다”처럼 대상과 범위의 차이를 들어 답하시옵소서. 우리 차례에는 실제로 기능이 겹치는 기구를 그 이름과 함께 짚어야 반박이 권점에 오르옵니다.'
        : '셋째 결언은 짧게, 우리만의 일 하나와 없을 때의 문제 하나를 분명히 남기시옵소서. 앞서 받은 공격이 있다면 그 차이를 한 번 더 못 박으시면 좋사옵니다.'}; }
    const kb=this.kbAnswer(q,o); if(kb) return {key:'kb', text:this.say(kb)};
    return {key:'none', text:`그 물음에 꼭 맞는 답은 저희 자료에 없사옵니다. 이렇게 물어 보시면 도움이 되겠사옵니다: “${mo?mo.name+'의 약점은?':'사헌부와 우리는 무엇이 다른가?'}”, “우리가 없어지면 누가 곤란한가?”, “오늘날로 치면 어떤 기관인가?”`};
  }
  councilPrompt(q,o,t,c,rule,who){
    const C=this.constructor, xs=C.ORGS.filter(x=>x.id!==o.id && this.mentions(q,x));
    const brief=x=>`[${x.name}] 기능: ${x.one}. ${x.detail} 위상: ${x.status} 관계: ${x.relation} 폐지 시 문제: ${x.problem} 성리학: ${x.neo} 재정: ${x.finance} 예상 공격과 대응: ${x.counters.map(k=>`${this.org(k.by).name}의 공격 "${k.attack}" → 대응 "${k.reply}"`).join(' / ')} 오늘날 비유: ${x.modern.like}`;
    const hist=c.chat.slice(-6).map(m=>`${m.me?'대표':m.who}: ${m.text}`).join('\n');
    return `너는 조선 ${o.name}의 관원(${who})이다. 고등학교 1학년 학생이 ${o.name}의 대표로 어전회의 토론 게임에 참여해 숙의(작전 회의)를 하고 있다. 학생의 질문에 정확히 답하라.
규칙:
- 질문에 직접 답한다. 질문과 관계없는 일반론은 말하지 않는다. 다른 기구에 대해 물으면 그 기구에 대해 답한다.
- 아래 자료와 고등학교 한국사 수준의 확실한 사실만 쓴다. 확실하지 않으면 모른다고 한다.
- 3~5문장, 쉬운 말에 조선 관원 말투(~하옵니다, ~사옵니다). 학생을 '대표 영감'이라 불러도 된다.
- 완성된 발언문을 대신 써 주지 말고, 근거와 방향을 짚어 준다.
- 게임 규칙: 혁파 지수(혁파 권점● − 존속 권점○)가 큰 세 기구가 혁파된다. 둘째 논박에서 다른 기구를 '반박'(기능이 겹치는 기구 이름과 기능을 짚어야 유효, 대상에 ●●)하거나 '옹호'(대상에 ○+1)할 수 있다.
- 대표의 비밀 어명(히든 미션): ${this.missionText(t.mission)}
- 지금 토론 차례: ${['','첫째 진언(입론)','둘째 논박','셋째 결언'][this.state.round]||''}
자료:
${brief(o)}
${xs.map(brief).join('\n')}
참고 답(규칙 기반, 필요하면 활용): ${rule.text}
최근 대화:
${hist}
대표의 질문: ${q}
관원의 답(말만 출력):`;
  }
  councilAsk(text){
    const s=this.state, c=s.council; if(!c) return; text=String(text||'').trim(); if(!text) return;
    if(c.chat.some(m=>m.pending)) return;
    const t=s.teams[c.team], o=this.org(t.org), C=this.constructor, M=C.MEMBERS[o.id]||['낭관','좌랑'];
    const maxQ=Math.max(3, Number(this.props&&this.props.councilQuestions)||8);
    const chat=[...c.chat, {who:'나', me:true, text}];
    if(c.asked>=maxQ){ chat.push({who:M[1], text:'이번 숙의에서 나눌 말은 이만하면 넉넉하옵니다. 이제 어전으로 돌아가 아뢰시지요.'}); this.setState({council:{...c, chat, draft:''}}); return; }
    const who=M[(c.asked+1)%2];
    let rule; try{ rule=this.councilRule(text,o,t,c); rule={...rule, text:this.say(rule.text)}; }catch(e){ console.error('councilRule',e); rule={key:'none', text:'다시 한번 물어 주시옵소서.'}; }
    const base={...c, draft:'', asked:c.asked+1, depth:{...c.depth, [rule.key]:(c.depth[rule.key]||0)+1}};
    const useAI = !(this.props && this.props.councilAI===false) && typeof window!=='undefined' && window.claude && typeof window.claude.complete==='function';
    if(!useAI){ this.setState({council:{...base, chat:[...chat, {who, text:rule.text}]}}); return; }
    this.setState({council:{...base, chat:[...chat, {who, text:'(관원이 자료를 살피며 답을 가다듬고 있습니다…)', pending:true}]}});
    const gid=this.gid, prompt=this.councilPrompt(text,o,t,c,rule,who);
    Promise.race([window.claude.complete(prompt), new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),15000))])
      .then(a=>String(a||'').trim()||rule.text).catch(()=>rule.text)
      .then(a=>{ if(this.gid!==gid) return; this.setState(st=>st.council ? {council:{...st.council, chat:st.council.chat.map(m=>m.pending?{who, text:a}:m)}} : null); });
  }
  // ===== 자동 진행 대사 생성(게임마다 달라짐) =====
  rng(seed){ let a=(seed>>>0)||1; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
  pickR(r,a){ return a[Math.floor(r()*a.length)%a.length]; }
  shuffleR(r,a){ a=[...a]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  fillK(tpl,o){ return tpl.replace(/\{tn\}/g, o.title+this.josa(o.title,'은','는')).replace(/\{n\}/g, o.name); }
  genOpening(o,r){
    const op=this.pickR(r,['전하, ','전하, 황공하오나 아뢰옵니다. ',`전하, 소신 ${o.title}이옵니다. `,'전하, 부디 들어 주시옵소서. ']);
    const strong=r()>0.35, args=this.shuffleR(r,o.args), parts=[];
    parts.push(r()<0.5 ? `저희 ${o.name}${this.josa(o.name,'은','는')} ${o.one}입니다.` : o.detail);
    parts.push(args[0]); if(strong) parts.push(args[1]);
    parts.push(this.pickR(r,['저희가 없으면 ','저희를 없애시면 ','만약 저희가 사라진다면 '])+o.problem);
    if(strong || r()<0.35) parts.push(o.relation);
    const x=r(); if(x<0.4) parts.push(o.neo); else if(x<0.75) parts.push(o.finance);
    return op+this.say(parts.join(' '))+' '+this.pickR(r,['부디 통촉하여 주시옵소서.','깊이 헤아려 주시옵소서.','저희 관청을 남겨 주시옵소서.']);
  }
  genClosing(o,r){ const a=this.pickR(r,o.args);
    return this.say(this.pickR(r,[o.closing, `${a} ${o.closing}`, `마지막으로 아뢰옵니다. ${o.problem} ${o.closing}`, `${o.finance} ${o.closing}`])); }
  genRe(tg,by,c,v){ const J=(w,a,b)=>w+this.josa(w,a,b), kw=c.keys[0]||tg.keys[0];
    const T=[`허나 ${by.name}에서도 ‘${kw}’ 같은 일을 이미 다루고 있사옵니다. 굳이 ${J(tg.name,'을','를')} 따로 둘 까닭이 무엇이옵니까?`,
      `방금의 답은 이름만 다를 뿐이옵니다. 그 일을 ${J(by.name,'이','가')} 아우르면 국고도 아끼고 일도 한곳으로 모이지 않사옵니까?`,
      `${tg.title}께 다시 묻사옵니다. ${J(tg.name,'이','가')} 사라진다 한들 ${J(by.name,'이','가')} 있는데 무엇이 그리 곤란하겠사옵니까?`];
    return T[v%T.length]; }
  genFin(tg,by){ return this.say(`${by.name}의 일과 저희 일은 그 대상과 범위가 다르옵니다. 저희 ${tg.name}${this.josa(tg.name,'은','는')} ${tg.one}입니다. ${tg.problem}`); }
  weakReply(v){ const W=['저희는 오랫동안 맡은 일을 충실히 해 왔사옵니다. 하루아침에 없애시면 조정이 어지러워지옵니다.','그 말씀은 지나치옵니다. 저희가 하는 일은 결코 가볍지 않사옵니다.','저희 관청이 없어지면 백성이 불편해질 것이옵니다. 부디 헤아려 주시옵소서.','조상 대대로 이어 온 관청을 어찌 없애겠사옵니까. 거두어 주시옵소서.']; return W[v%W.length]; }
  buildScript(teams, seed){
    const C=this.constructor, r=this.rng(seed), own={}; (teams||[]).forEach((t,i)=>{ if(t.org) own[t.org]=i; });
    const ai={}; C.ORGS.forEach(o=>{ ai[o.id]={ r1:this.genOpening(o,r), r3:this.genClosing(o,r) }; });
    const cnt={}, plan=[];
    this.shuffleR(r, C.ORGS).forEach(tg=>{
      const cands=this.shuffleR(r, tg.counters.map((c,ci)=>({c,ci})).filter(x=>own[x.c.by]===undefined)); if(!cands.length) return;
      cands.sort((a,b)=>(cnt[a.c.by]||0)-(cnt[b.c.by]||0)); const x=cands[0]; cnt[x.c.by]=(cnt[x.c.by]||0)+1;
      plan.push({target:tg.id, ci:x.ci, by:x.c.by, full:true, q:r(), q2:r(), v:Math.floor(r()*1000)}); });
    const pool=this.shuffleR(r, C.ORGS.flatMap(tg=>tg.counters.map((c,ci)=>({target:tg.id, ci, by:c.by}))).filter(x=>own[x.by]===undefined && !plan.some(p=>p.target===x.target && p.ci===x.ci)));
    const exN=3+Math.floor(r()*2), ex=[];
    for(const x of pool){ if(ex.length>=exN) break; if(ex.some(e=>e.target===x.target)) continue; ex.push({...x, full:false, q:r(), q2:1, v:Math.floor(r()*1000)}); }
    return { seed, ai, plan:[...plan.slice(0,6), ...ex.slice(0,2), ...plan.slice(6), ...ex.slice(2)] };
  }
  councilAskOld(text){
    const s=this.state, c=s.council; if(!c) return; text=String(text||'').trim(); if(!text) return;
    const maxQ=6; const t=s.teams[c.team], o=this.org(t.org), C=this.constructor, M=C.MEMBERS[o.id]||['낭관','좌랑'];
    const chat=[...c.chat, {who:'나', me:true, text}];
    if(c.asked>=maxQ){ chat.push({who:M[1], text:'이번 숙의에서 나눌 말은 이만하면 넉넉하옵니다. 이제 어전으로 돌아가 아뢰시지요.'}); this.setState({council:{...c, chat, draft:''}}); return; }
    const other=C.ORGS.find(x=>x.id!==o.id && this.alias(x).some(a=>this.has(text,a)));
    const has=re=>re.test(text);
    let topic = other ? 'alt' : has(/대신|겹치|중복|차이|다른\s*기구|공격|반박|상대|누가/) ? 'alt' : has(/없으면|없애|폐지|사라|문제|곤란|피해/) ? 'prob' : has(/성리학|유교|유학|이념|왕도|민본|덕치|명분/) ? 'neo' : has(/재정|돈|비용|국고|절감|겸직|아끼|예산/) ? 'fin' : has(/하는\s*일|기능|역할|맡|무엇을|무슨\s*일|고유/) ? 'func' : 'none';
    const dk = topic==='alt' && other ? 'alt-'+other.id : topic; const dep=(c.depth[dk]||0)+1;
    const attackers=[...new Set(o.counters.map(k=>this.org(k.by).name))].join(', ');
    let ans;
    const kb=this.kbAnswer(text,o);
    if(kb){ ans=this.say(kb); topic='kb'; }
    else if(topic==='func') ans = dep===1 ? '우리 관청에서 날마다 하는 일을 떠올려 보시지요. 무엇을 다루고, 누구를 상대하옵니까?' : dep===2 ? `‘${o.keys[0]}’, ‘${o.keys[1]}’ 같은 말이 우리 일을 가장 잘 드러내지 않겠사옵니까?` : this.say(o.detail);
    else if(topic==='prob') ans = dep===1 ? '우리가 사라지면 누가 가장 먼저 곤란해지겠사옵니까? 전하이옵니까, 관리이옵니까, 백성이옵니까?' : this.say(o.problem);
    else if(topic==='neo') ans = dep===1 ? '성리학이 중히 여기는 왕도, 민본, 덕치, 명분 가운데 우리 일과 닿는 것이 무엇이겠사옵니까?' : this.say(o.neo);
    else if(topic==='fin') ans = dep===1 ? '우리 관청을 없애면 실제로 얼마나 아낄 수 있겠사옵니까? 아끼는 것보다 잃는 것이 크지 않사옵니까?' : this.say(o.finance);
    else if(topic==='alt'){
      if(other){ const k=o.counters.find(x=>x.by===other.id);
        ans = k ? (dep===1 ? `${other.name}${this.josa(other.name,'과','와')} 우리는 무엇을 ‘대상’으로 삼는지가 다르지 않사옵니까? 그 차이를 짚어 보시지요.` : this.say(k.reply))
                : `${other.name}${this.josa(other.name,'은','는')} 우리와 하는 일이 크게 겹치지 않사옵니다. 오히려 ${attackers} 쪽을 경계하셔야 하옵니다.`;
      } else ans = dep===1 ? '누가 우리 일을 대신할 수 있다고 나설 것 같사옵니까? 기구 이름을 들어 물어 주시면 함께 따져 보겠사옵니다.' : `${attackers}${this.josa(attackers,'이','가')} 그리 나올 수 있사옵니다. 각 기구와 무엇이 다른지 하나씩 물어 보시지요.`;
    } else ans = '무엇이 궁금하신지 조금 더 분명히 물어 주시옵소서. 하는 일, 없어질 때의 문제, 다른 기구와의 차이, 성리학, 재정 가운데 무엇이옵니까?';
    chat.push({who:M[(c.asked+1)%2], text:ans});
    this.setState({council:{...c, chat, draft:'', asked:c.asked+(topic==='none'?0:1), depth:{...c.depth,[dk]:dep}}});
  }
  closeCouncil(){ this.setState({council:null, roundOn:this.state.roundLeft>0, autoPaused:false}); }
  tickAuto(){
    const s=this.state; if(s.screen!==4 || s.autoPaused || s.council) return;
    if(this.speaking && !s.typing) return;
    const now=Date.now(), f=this.speedF();
    if(s.typing){
      const e=s.log[s.typing.i]; if(!e){ this.setState({typing:null}); return; }
      const n=s.typing.n+Math.max(1,Math.round(3/f));
      if(n>=e.text.length){ this.waitUntil=now+this.readGap(e.text); this.setState({typing:null}); }
      else this.setState({typing:{i:s.typing.i, n}});
      return;
    }
    if(now<(this.waitUntil||0)) return;
    const nx=this.nextAutoEntry(s); if(!nx) return;
    if(!s.thinking){ this.thinkUntil=now+(nx.entry.kind==='king'?1000:2400)*f; this.setState({thinking:{kind:nx.entry.kind, org:nx.entry.org||null}}); return; }
    if(now<(this.thinkUntil||0)) return;
    this.setState(st=>{ const n2=this.nextAutoEntry(st); if(!n2) return {thinking:null};
      this.speak(n2.entry);
      const p={ thinking:null, log:[...st.log, n2.entry], typing:{i:st.log.length, n:0}, ...this.recordEntry(st, n2.entry) };
      if(n2.inbox) p.inbox=st.inbox.slice(1); else p.turnIdx=st.turnIdx+1;
      return p; });
  }
  recordEntry(st,e){ const r={};
    if(e.sp) r.spk={...(st.spk||{}), [e.org]:{...((st.spk||{})[e.org]||{}), [e.sp]:e.text}};
    if(e.ev){ const ev={...e.ev, text:e.text}; if(ev.t==='def') ev.ok=this.defOk(e.text); r.events=[...(st.events||[]), ev]; }
    return r; }
  advance(){
    const s=this.state; this.waitUntil=0; this.thinkUntil=0; this.stopSpeak();
    if(s.typing){ this.setState({typing:null}); return; }
    if(!s.thinking){ const nx=this.nextAutoEntry(s); if(nx) this.setState({thinking:{kind:nx.entry.kind, org:nx.entry.org||null}}); }
  }
  scrollLog(){
    const el=this.logRef.current; if(!el) return;
    const k=this.state.log.length+'-'+this.state.screen+'-'+(this.state.typing?this.state.typing.n:'')+'-'+(this.state.thinking?1:0);
    if(this.lastScroll!==k){ this.lastScroll=k; requestAnimationFrame(()=>{ if(this.logRef.current) this.logRef.current.scrollTop=this.logRef.current.scrollHeight; }); }
  }
  toggleBgm(){
    const B=window.GugakBGM; if(!B) return;
    const p=this.props||{}; const vol=p.bgmVolume??0.5;
    if(this.bgm){ B.stop(); this.bgm=false; } else { B.start(vol, p.bgmUrl||''); this.bgm=true; this.bgmMode=null; }
    this.forceUpdate();
  }
  // ===== 조선 어투 변환 =====
  jong(ch){ const c=(ch||'').charCodeAt(0)-0xAC00; return (c>=0 && c<=11171) ? c%28 : -1; }
  stripJong(ch){ const c=ch.charCodeAt(0); return String.fromCharCode(c-((c-0xAC00)%28)); }
  joseonEnd(s){
    if(/(옵니다|옵나이다|소서|나이다|옵니까|오리까|이까)$/.test(s)) return s;
    const L=s.length, last=s[L-1], pre=s[L-2]||'';
    if(/습니다$/.test(s)) return s.replace(/습니다$/,'사옵니다');
    if(/니다$/.test(s)){ const p=s[L-3]; if(this.jong(p)===17) return s.slice(0,-3)+this.stripJong(p)+'옵니다'; return s; }
    if(/(이에요|예요)$/.test(s)) return s.replace(/(이에요|예요)$/,'이옵니다');
    if(/해요$/.test(s)) return s.replace(/해요$/,'하옵니다');
    if(/돼요$/.test(s)) return s.replace(/돼요$/,'되옵니다');
    if(/[아어여]요$/.test(s)) return s.slice(0,-2)+'사옵니다';
    if(/[니지죠]요?$/.test(s) && last==='요') return s.slice(0,-1)+'사옵니다';
    if(last==='오') return s.slice(0,-1)+'옵니다';
    if(last==='소' && this.jong(pre)>0) return s.slice(0,-1)+'사옵니다';
    if(/는다$/.test(s)) return s.slice(0,-2)+'사옵니다';
    if(last==='다'){
      if(pre==='이') return s.slice(0,-1)+'옵니다';
      const j=this.jong(pre);
      if(j===4) return s.slice(0,-2)+this.stripJong(pre)+'옵니다';
      if(j>0) return s.slice(0,-1)+'사옵니다';
      if(['하','크','되','쁘','프','르','쓰'].includes(pre)) return s.slice(0,-1)+'옵니다';
      if(j===0) return s.slice(0,-1)+'이옵니다';
      return s;
    }
    if(last==='음') return s.slice(0,-1)+'사옵니다';
    if(this.jong(last)===16) return s.slice(0,-1)+this.stripJong(last)+'옵니다';
    if('고며서면게지니나도만를을에의와과로요'.includes(last)) return s;
    if(this.jong(last)>=0) return s+'이옵니다';
    return s;
  }
  joseon(text){
    if(!text) return '';
    let t=String(text).replace(/우리는/g,'저희는').replace(/우리가/g,'저희가').replace(/우리 /g,'저희 ').replace(/(^|\s)나는 /g,'$1소신은 ').replace(/(^|\s)내가 /g,'$1소신이 ');
    const out=[]; const re=/[^.!?\n]+[.!?]*/g; let m;
    while((m=re.exec(t))){ let seg=m[0].trim(); if(!seg) continue;
      const pm=seg.match(/[.!?]+$/); const punct=pm?pm[0]:'.'; let body=pm?seg.slice(0,-pm[0].length).trim():seg;
      if(punct.includes('?')){ out.push(body+'?'); continue; }
      out.push(this.joseonEnd(body)+(punct.includes('!')?'!':'.')); }
    return out.join(' ');
  }

  // ===== 도우미 =====
  org(id){ return this.constructor.ORGS.find(o=>o.id===id); }
  norm(t){ return String(t||'').replace(/\s+/g,''); }
  has(t,k){ return this.norm(t).includes(this.norm(k)); }
  alias(o){ return o.alias || [o.name]; }
  josa(w,a,b){ const c=w.charCodeAt(w.length-1)-0xAC00; return (c>=0 && c<=11171 && c%28) ? a : b; }
  ownerMap(){ const m={}; this.state.teams.forEach((t,i)=>{ if(t.org) m[t.org]=i; }); return m; }
  suggest(o){ return { q1:o.detail, q2:o.problem, q3:o.counters[0].reply, q4:o.neo, q5:o.finance }; }
  makeSpeech(t){ const o=this.org(t.org); if(!o) return ''; const a=t.ans; const body=this.say(['q1','q2','q3','q4','q5'].map(k=>a[k].trim()).filter(Boolean).join('\n'));
    return `전하, ${o.title}${this.josa(o.title,'으로','로')}서 아뢰옵니다. ${body}${body?' ':''}부디 통촉하여 주시옵소서.`; }
  aiSpeech(o){ return `저희 ${o.name}${this.josa(o.name,'은','는')} ${o.one}이옵니다. ${o.args[0]} 저희가 없으면 ${o.problem}`; }
  updTeam(i,fn){ this.setState(s=>({ teams:s.teams.map((t,k)=>k===i?{...t,...fn(t)}:t) })); }
  updDraft(i,patch){ this.setState(s=>({ drafts:s.drafts.map((d,k)=>k===i?{...d,...patch}:d) })); }
  go(n){ this.setState(s=>({ screen:n, maxStep:Math.max(s.maxStep,n) })); if(typeof window!=='undefined') window.scrollTo(0,0); }

  // ===== 흐름 =====
  startMode(m){
    if(this.state.mode && this.state.maxStep>=1){ this.setState({confirmReset:true, pendingMode:m}); return; }
    const teams = m==='single' ? [this.newTeam('나')] : (m==='remote' ? [] : [this.newTeam('1팀'),this.newTeam('2팀')]);
    this.setState({ mode:m, teams, activeTeam:0, pending:null, screen:1, maxStep:1 });
  }
  doReset(){
    const m=this.state.pendingMode; this.stopHost(); this.gid++; clearTimeout(this.tm); this.tm=null;
    this.setState(this.fresh({ narrow:this.state.narrow }), ()=>{ if(m) this.startMode(m); });
  }
  setTeamCount(n){
    if(this.state.maxStep>=4) return;
    n=Math.max(2,Math.min(10,n));
    this.setState(s=>{ let t=s.teams.slice(0,n); while(t.length<n) t.push(this.newTeam(`${t.length+1}팀`)); return { teams:t, activeTeam:Math.min(s.activeTeam,n-1) }; });
  }
  pick(id){ if(this.state.maxStep>=4 || this.state.mode==='remote') return; const own=this.ownerMap(); if(own[id]!==undefined && own[id]!==this.state.activeTeam) return; this.setState({pending:id}); }
  confirmPick(){
    const s=this.state; if(!s.pending || s.maxStep>=4) return;
    const teams=s.teams.map((t,i)=>i===s.activeTeam?(t.org===s.pending?t:{...this.newTeam(t.name), cid:t.cid, org:s.pending}):t);
    if(s.mode==='single'){ const tt=teams; this.setState({teams:tt, pending:null, timeLeft: s.maxStep>=3 ? s.timeLeft : this.prepSecs(), timerOn:true, timeUp:false, prepTeam:0, prepTab:'A'}, ()=>this.go(3)); return; }
    const next=teams.findIndex(t=>!t.org);
    this.setState({ teams, activeTeam: next>=0?next:s.activeTeam, pending: null });
  }
  goPrep(){
    const s=this.state; if(!(s.teams.length && s.teams.every(t=>t.org))) return;
    if(s.maxStep<3) this.setState({ timeLeft:this.prepSecs(), timerOn:true, timeUp:false, prepTeam:0, prepTab:'A' });
    this.go(3);
  }
  enterDebate(){
    const s=this.state;
    if(s.maxStep>=4){ this.go(4); return; }
    const drafts=s.teams.map(t=>({ r1: t.speech || this.makeSpeech(t), r3:'', resp:'', rr:'', target:null, type:'반박', text:'' }));
    this.waitUntil=0; this.thinkUntil=0;
    const teams=this.assignMissions(s.teams.map(t=>({...t, mission:null})));
    const script=this.buildScript(teams, (Date.now()%1000000)+Math.floor(Math.random()*1000)+1);
    this.setState({ teams, script, events:[], spk:{}, missionOpen:s.mode==='single', drafts, timerOn:false, round:1, turnIdx:0, roundLeft:this.roundSecs(1), roundOn:true, roundUp:false, log:[this.pushKing('어전회의를 시작한다. 첫째 진언(입론)이다. 의정부부터 차례로 기구가 필요한 이유를 아뢰라. 또한 각 기구의 대표에게는 따로 비밀 어명(히든 미션)을 내렸으니, 그것까지 이루어야 하리라.')] }, ()=>this.go(4));
  }

  queue(round, st){
    const C=this.constructor, s=st||this.state, own={}, out=[];
    s.teams.forEach((t,i)=>{ if(t.org) own[t.org]=i; });
    const A=(kind,org,text,x)=>({kind:'auto', org:org||null, entries:[{kind, org:org||undefined, text, ...(x||{})}]});
    const ATK=(by,target)=>({ev:{t:'atk', by, target, valid:true}}), DEF=(org)=>({ev:{t:'def', org}});
    const P=s.script || this.buildScript(s.teams, 7);
    if(round===1 || round===3){
      const r=this.rng(P.seed+round*7919);
      C.ORGS.forEach((o,i)=>{ const ti=own[o.id];
        if(i>0 && r()<0.4) out.push(A('king', null, this.fillK(this.pickR(r, round===1?C.KING_R1:C.KING_R3), o)));
        if(ti!==undefined) out.push({kind:'p1', org:o.id, team:ti});
        else out.push(A('ai', o.id, (P.ai[o.id]||{})[round===1?'r1':'r3'] || this.say(o.closing), {sp: round===1?'r1':'r3'})); });
    } else if(round===2){
      // 열 기구가 모두 한 번 이상 공격받고 답하며, 자동 진행 기구는 모두 한 번 이상 공격에 나선다(발언 기회 균등)
      const r=this.rng(P.seed+2*7919); let k=0;
      P.plan.forEach(p=>{
        const tg=this.org(p.target), c=tg.counters[p.ci], by=this.org(p.by), tOwn=own[p.target];
        if(!c || own[p.by]!==undefined) return;
        const th=C.THREADS.find(x=>x.target===p.target && x.ci===p.ci);
        const re=th ? th.re : this.genRe(tg,by,c,p.v);
        const op=['전하, ','전하, 아뢰옵니다. ','황공하오나 한 말씀 올리옵니다. ','전하, 감히 아뢰옵니다. '][p.v%4];
        const atk=`${op}${tg.name}에 대하여 아뢰옵니다. ${this.say(c.attack)}`;
        if(tOwn!==undefined){
          out.push(A('ai', p.by, `${atk} ${tg.title}${this.josa(tg.title,'은','는')} 이에 어찌 답하겠소?`, ATK(p.by,p.target)));
          out.push(A('king', null, `${tg.title}${this.josa(tg.title,'은','는')} ${by.title}의 논박에 답하라.`));
          out.push({kind:'p2a', org:p.target, team:tOwn, by:p.by, attack:this.say(c.attack)});
          if(p.full){ out.push(A('ai', p.by, re, ATK(p.by,p.target))); out.push({kind:'p2b', org:p.target, team:tOwn, by:p.by, attack:re}); }
        } else {
          out.push(A('ai', p.by, atk, ATK(p.by,p.target)));
          const weak=p.q<0.3;
          out.push(A('ai', p.target, weak ? this.weakReply(p.v) : this.say(c.reply), DEF(p.target)));
          if(weak && r()<0.7) out.push(A('king', null, this.pickR(r, C.KING_WEAK)));
          if(p.full){ out.push(A('ai', p.by, re, ATK(p.by,p.target)));
            const weak2=p.q2<0.3; out.push(A('ai', p.target, weak2 ? this.weakReply(p.v+1) : (th ? th.fin : this.genFin(tg,by)), DEF(p.target))); }
        }
        if(k%2===1) out.push(A('king', null, this.pickR(r, C.KING_MOD)));
        k++;
      });
      s.teams.forEach((t,ti)=>{ const o=this.org(t.org); if(!o) return;
        out.push(A('king', null, `이제 ${o.title}${this.josa(o.title,'은','는')} 다른 기구 하나를 골라 반박하거나 옹호하라. 기능이 실제로 겹치는 곳을 짚은 반박만 권점에 올리겠다.`));
        out.push({kind:'p2act', org:o.id, team:ti}); });
    }
    return out;
  }

  submitP1(over){
    const s=this.state, t=this.queue(s.round)[s.turnIdx]; if(!t || t.kind!=='p1') return;
    const key=s.round===1?'r1':'r3'; const text=String(over!=null?over:(s.drafts[t.team][key]||'')).trim(); if(!text) return;
    this.setState(st=>({ teams:st.teams.map((x,i)=>i===t.team?{...x,[key]:text}:x), log:[...st.log,{kind:'player', org:t.org, team:t.team, text}], turnIdx:st.turnIdx+1 }));
  }
  isOverlap(targetId,text,myId){
    const tg=this.org(targetId); if(!tg) return false;
    return tg.counters.some(c=> c.by===myId || this.alias(this.org(c.by)).some(a=>this.has(text,a)));
  }
  bestReply(tg,text){
    let best=null, bs=0;
    tg.counters.forEach(c=>{ let sc=c.keys.filter(k=>this.has(text,k)).length + 2*this.alias(this.org(c.by)).filter(a=>this.has(text,a)).length; if(sc>bs){bs=sc;best=c;} });
    return best ? best.reply : `${tg.args[1]} 그러니 우리 기구의 역할은 다른 곳이 대신하기 어렵소.`;
  }
  submitResp(kind, over){
    const s=this.state, t=this.queue(s.round)[s.turnIdx]; if(!t || t.kind!==kind) return;
    const key = kind==='p2a' ? 'resp' : 'rr';
    const text=String(over!=null?over:(s.drafts[t.team][key]||'')).trim();
    const ents = text ? [{kind:'player', org:t.org, team:t.team, text:`[${kind==='p2a'?'대응':'재대응'}] ${text}`}] : [this.pushKing('답이 없으니 다음으로 넘어가겠다.')];
    this.waitUntil=Date.now()+1200;
    const ev={t:'def', org:t.org, text, ok:this.defOk(text)};
    this.setState(st=>({ teams:st.teams.map((x,i)=>i===t.team?{...x, r2:{...(x.r2||{}), [key]:text}}:x), log:[...st.log,...ents], events:[...(st.events||[]), ev], turnIdx:st.turnIdx+1 }));
  }
  submitP2(over){
    const s=this.state, C=this.constructor, t=this.queue(s.round)[s.turnIdx]; if(!t || t.kind!=='p2act') return;
    const d=over||s.drafts[t.team]; if(!d.target) return;
    const me=this.org(t.org), tg=this.org(d.target), own=this.ownerMap();
    const text=(d.text||'').trim();
    const valid = d.type==='반박' && this.norm(text).length>=C.SCORING.minLen && this.isOverlap(d.target,text,t.org);
    const inbox=[];
    const tOwner=own[d.target];
    if(tOwner!==undefined) inbox.push({kind:'king', text:`${tg.title}${this.josa(tg.title,'은','는')} 셋째 결언에서 답할 수 있다.`});
    else inbox.push({kind:'ai', org:d.target, text: this.say(d.type==='반박' ? this.bestReply(tg,text) : `${me.title}의 지지에 감사하옵니다. ${tg.args[2]}`), ...(d.type==='반박'?{ev:{t:'def', org:d.target}}:{})});
    if(d.type==='반박') inbox.push({kind:'king', text: valid ? '기능이 겹치는 지점을 짚은 반박이다. 권점에 올리겠다.' : '반박은 들었으나, 기능이 겹치는 기구를 근거로 짚지 못했거나 내용이 짧다. 권점에는 올리지 않겠다.'});
    this.waitUntil=Date.now()+1200;
    this.setState(st=>({ teams:st.teams.map((x,i)=>i===t.team?{...x, r2:{...(x.r2||{}), target:d.target, type:d.type, text, valid}}:x),
      log:[...st.log,{kind:'player', org:t.org, team:t.team, text:`[${d.type} → ${tg.name}] ${text||'(내용 없음)'}`}], inbox:[...(st.inbox||[]),...inbox], turnIdx:st.turnIdx+1,
      events:[...(st.events||[]), d.type==='반박' ? {t:'atk', by:t.org, target:d.target, valid, text} : {t:'sup', by:t.org, target:d.target, text}] }));
  }
  skipTurn(){
    const s=this.state, cur=this.queue(s.round)[s.turnIdx]; if(!cur || cur.team===undefined) return;
    const o=this.org(cur.org), ke=this.pushKing(`${o.title}${this.josa(o.title,'이','가')} 자리에 없으니 다음 순서로 넘어가겠다.`);
    if(s.council && s.council.team===cur.team) this.closeCouncil();
    this.waitUntil=Date.now()+1200;
    this.setState(st=>({ log:[...st.log, ke], turnIdx:st.turnIdx+1 }));
  }
  nextRound(){
    const s=this.state;
    if(s.round<3){ const r=s.round+1;
      const msg = r===2 ? '둘째 논박을 시작한다. 기능이 겹친다고 여기는 기구를 서로 논박하고, 논박을 받은 기구는 답하라. 말이 오가며 근거가 드러날 것이다.' : '셋째 결언(최종 변론)이다. 각 기구는 한두 문장으로 마무리하라.';
      this.waitUntil=0; this.thinkUntil=0;
      const ke=this.pushKing(`${msg} 제한 시간은 ${Math.round(this.roundSecs(r)/60)}분이다.`); this.setState(st=>({ round:r, turnIdx:0, roundLeft:this.roundSecs(r), roundOn:true, roundUp:false, log:[...st.log,ke] }));
    } else {
      if(s.maxStep<5) this.setState(st=>({ roundOn:false, log:[...st.log,{kind:'king', text:'모든 의견을 들었다. 이제 저울에 올려 판정하겠다.'}] }));
      this.go(5);
    }
  }

  // ===== 히든 미션 =====
  assignMissions(teams){
    const C=this.constructor; const others=id=>C.ORGS.filter(o=>o.id!==id);
    return teams.map(t=>{ if(t.mission || !t.org) return t; const r=Math.random(); let m;
      if(r<0.3){ const p=others(t.org); m={type:'ally', org:p[Math.floor(Math.random()*p.length)].id}; }
      else if(r<0.6){ const p=others(t.org).filter(o=>o.base>=5); m={type:'topple', org:p[Math.floor(Math.random()*p.length)].id}; }
      else if(r<0.8) m={type:'persuade'}; else m={type:'eloquent'};
      return {...t, mission:m}; });
  }
  missionText(m){ if(!m) return '—'; const n=m.org?this.org(m.org).name:''; return m.type==='ally' ? `${n}${this.josa(n,'과','와')} 함께 살아남기` : m.type==='topple' ? `${n}${this.josa(n,'이','가')} 혁파되게 하기` : m.type==='persuade' ? '둘째 논박에서 기능이 겹치는 곳을 정확히 짚어 연산군의 동의 얻기' : '존속 권점(○) 7개 이상 얻기'; }
  missionDone(t,vv){ const m=t.mission; if(!m) return false; const ab=vv.abs.map(r=>r.o.id);
    if(m.type==='ally') return !ab.includes(m.org) && !ab.includes(t.org); if(m.type==='topple') return ab.includes(m.org);
    if(m.type==='persuade') return !!(t.r2 && t.r2.valid); return this.scoreTeam(t).keep>=7; }
  // ===== 채점 =====
  // ===== 권점 채점: 열 기구 모두 '실제로 한 발언'을 같은 기준으로 채점한다 =====
  defOk(text){ const S=this.constructor.SCORING; return this.norm(text).length>=S.minLen && (S.contrastWords.some(w=>this.has(text,w)) || this.constructor.ORGS.some(x=>this.alias(x).some(a=>this.has(text,a)))); }
  scoreOrg(id, st){
    const C=this.constructor, S=C.SCORING; st=st||this.state;
    const zero={ total:0, keep:0, cut:0, idx:0, items:[], mis:[], kws:[], hits:0, defs:0, by:[] };
    const o=this.org(id); if(!o) return zero;
    try{
      const t=st.teams.find(x=>x.org===id), sp=(st.spk||{})[id]||{};
      const said = t ? [t.r1,t.r3].join(' ') : [sp.r1,sp.r3].join(' ');
      const ok=this.norm(said).length>=S.minLen, items=[];
      let kws=[]; if(ok){ kws=o.keys.filter(k=>this.has(said,k)); kws=kws.filter(k=>!kws.some(k2=>k2!==k && this.norm(k2).includes(this.norm(k)))); }
      items.push({key:'func', label:'고유한 일을 밝힘', got:Math.min(S.funcMax,kws.length), max:S.funcMax});
      const ph = ok ? [...new Set([...S.probWords,...o.probKeys])].filter(k=>this.has(said,k)) : [];
      items.push({key:'prob', label:'없을 때 생길 문제', got:Math.min(S.probMax,ph.length), max:S.probMax});
      let alt=0; if(ok){ if(C.ORGS.some(x=>x.id!==id && this.alias(x).some(a=>this.has(said,a)))) alt++; if(S.contrastWords.some(w=>this.has(said,w))) alt++; }
      items.push({key:'alt', label:'다른 기구와 다른 점', got:Math.min(S.altMax,alt), max:S.altMax});
      const neo = ok && [...S.neoWords,...S.finWords].some(w=>this.has(said,w)) ? 1 : 0;
      items.push({key:'neo', label:'통치 이념·재정과 연결', got:neo, max:1});
      const ev=st.events||[];
      const atk=ev.filter(e=>e.t==='atk' && e.target===id && e.valid);
      const hits=Math.min(S.hitMax, atk.length);
      const defs=Math.min(S.r2Max, atk.length, ev.filter(e=>e.t==='def' && e.org===id && e.ok).length);
      items.push({key:'r2', label:'지적에 맞선 답변', got:defs, max:S.r2Max});
      const sup=Math.min(1, ev.filter(e=>e.t==='sup' && e.target===id).length);
      if(sup) items.push({key:'sup', label:'다른 기구의 옹호', got:sup, max:1});
      const sents=[said, ...ev.filter(e=>e.t==='def' && e.org===id).map(e=>e.text||'')].join('\n').split(/[.!?。\n]/);
      const mis=[], seen={};
      C.ORGS.forEach(x=>{ if(x.id===id) return; x.mis.forEach(kw=>{ if(seen[kw]) return;
        if(sents.some(se=>this.has(se,kw) && !this.alias(x).some(a=>this.has(se,a)) && !S.contrastWords.some(w=>this.has(se,w)))){ seen[kw]=1; mis.push({kw, owner:x.name}); } }); });
      const keep=Math.min(10, items.reduce((a,b)=>a+b.got,0)), cut=hits*2+mis.length;
      return { total:keep, keep, cut, idx:cut-keep, items, mis, kws, hits, defs, by:[...new Set(atk.map(e=>e.by))] };
    }catch(e){ console.error('scoreOrg',e); return zero; }
  }
  scoreTeam(t){ return this.scoreOrg(t && t.org); }
  // ===== 확인 문제(호스트·참가 기기 공용) =====
  quizSet(ro){
    const C=this.constructor, qOrgs=C.ORGS.filter(o=>o.id!==ro.id), base=Math.max(0,C.ORGS.indexOf(ro)), pickO=k=>qOrgs[(base+k*3)%qOrgs.length];
    const Q=[
      {q:`${ro.name}의 기능으로 옳은 것은?`, opts:[ro.one,pickO(1).one,pickO(2).one,pickO(3).one], ans:0, why:`${ro.name}: ${ro.detail}`},
      {q:'왕의 잘못과 정책에 대해 바른말(간쟁)을 올리는 것을 주된 일로 삼은 기구는?', opts:['사헌부','사간원','승정원','의금부'], ans:1, why:'사간원은 왕을 향한 간쟁, 사헌부는 관리를 향한 감찰을 맡아 구분된다.'},
      {q:'6조 직계제에 대한 설명으로 옳은 것은?', opts:['의정부가 6조 업무를 먼저 심의한 뒤 왕에게 올리는 방식','6조가 의정부를 거치지 않고 왕에게 직접 보고하는 방식','홍문관이 경연을 주관하는 제도','사헌부·사간원이 관리 임명에 동의하는 제도'], ans:1, why:'6조 직계제는 왕권을 강화하는 운영(태종·세조), 의정부 서사제는 재상 합의를 강화하는 운영(세종)이다.'},
      C.GOALQ[Math.min(C.GOALQ.length-1, Number(this.props&&this.props.goalQuestion)||1)]  // 학습목표 선택형 1문항(기본: 연산군·중종반정 사례)
    ];
    return Q.map((x,qi)=>{ const order=[0,1,2,3].map(j=>(j+base+qi)%4); return { q:x.q, box:x.box||'', why:x.why, opts:order.map(j=>x.opts[j]), ans:order.indexOf(x.ans) }; });
  }
  essaySet(){ return [{ id:'e1', q:'태종·세조 때의 6조 직계제와 세종 때의 의정부 서사제를 비교하고, 이처럼 운영 방식이 바뀐 까닭을 당시의 정치 상황과 연결하여 서술하시오.',
    cond:'조건: ① 두 운영 방식의 차이 ② 각 왕이 그 방식을 택한 까닭 ③ ‘정치 상황에 따라 제도가 변한다’는 결론 — 3~5문장',
    model:'6조 직계제는 6조가 의정부를 거치지 않고 왕에게 바로 보고하는 방식이고, 의정부 서사제는 의정부가 6조의 일을 먼저 심의한 뒤 왕에게 올리는 방식이다. 태종과 세조는 왕자의 난·계유정난처럼 힘으로 왕위에 올라 왕권을 굳힐 필요가 컸기 때문에 6조 직계제를 택했다. 반면 세종은 이미 안정된 왕권 위에서 재상들의 합의를 살려 국정을 운영하고자 의정부 서사제를 시행했다. 이처럼 같은 기구라도 왕권과 신권의 관계라는 정치 상황에 따라 운영 방식이 달라졌다.',
    checks:[{text:'두 운영 방식의 차이(직접 보고 / 의정부의 심의)를 밝혔다', keys:['직접','거치지','심의','먼저']},{text:'왕권 강화·안정 등 정치 상황과 연결했다', keys:['왕권','강화','안정','계유정난','왕자의 난','즉위']},{text:'재상(신권)과의 관계를 언급했다', keys:['재상','신권','합의','정승','신하']},{text:'제도가 상황에 따라 변한다는 결론을 냈다', keys:['상황','따라','변화','변한','달라','바뀌']}] }]; }
  verdict(){
    const C=this.constructor, s=this.state;
    const N=Math.max(1,Math.min(5,Number(this.props&&this.props.abolishCount)||3));
    try{
      const own=this.ownerMap();
      const rows=C.ORGS.map((o,i)=>{ const sc=this.scoreOrg(o.id); return { o, i, ti:own[o.id], sc, keep:sc.keep, cut:sc.cut, hits:sc.hits, idx:sc.idx }; });
      const sorted=[...rows].sort((a,b)=> b.idx-a.idx || b.cut-a.cut || a.keep-b.keep || a.i-b.i); sorted.forEach((r,k)=>r.rank=k+1);
      return { rows, sorted, abs:sorted.slice(0,N), ab:sorted[0], tie: !!(sorted[N] && sorted[N].idx===sorted[N-1].idx) };
    }catch(e){ console.error('verdict',e); const rows=C.ORGS.map((o,i)=>({o,i,ti:undefined,sc:{items:[],mis:[],kws:[],by:[]},keep:0,cut:0,hits:0,idx:0,rank:i+1})); return { rows, sorted:rows, abs:rows.slice(0,N), ab:rows[0], tie:false }; }
  }
  feedback(t,sc){
    const tips={ func:'기구의 고유 기능을 나타내는 용어를 넣어 설명해 보자.', prob:'기구가 없어지면 ‘무엇이 어떻게’ 나빠지는지 구체적인 결과로 써 보자.', alt:'대신할 수 있다고 공격받을 만한 기구 이름을 들고, 기능의 대상·범위 차이를 밝혀 보자.', neo:'성리학의 왕도정치·민본·덕치나 재정 문제와 기구의 역할을 연결해 보자.', r2:'기능이 겹친다는 지적을 받으면 대상·범위의 차이를 들어 바로 답해 보자.', sup:'' };
    const goods={ func:'자기 기구의 고유 기능을 정확한 용어로 설명했다', prob:'폐지 시 생길 구체적인 문제를 제시했다.', alt:'다른 기구와의 기능 차이를 들어 대체 불가를 논증했다.', neo:'통치 이념이나 재정 문제와 기구의 역할을 연결했다.', r2:'기능이 겹친다는 지적에 차이를 들어 답했다.', sup:'다른 기구의 옹호를 이끌어 냈다.' };
    const it=[...sc.items].map(x=>({...x, r:x.max?x.got/x.max:0}));
    const good=it.filter(x=>x.got>0).sort((a,b)=>b.r-a.r).slice(0,2).map(x=>({text: x.key==='func' ? `${goods.func}(${sc.kws.slice(0,4).join(', ')}).` : goods[x.key]}));
    while(good.length<2) good.push({text: good.length===0 ? '세 차례의 토론 절차에 끝까지 참여했다.' : '자기 기구의 입장에서 발언을 완성해 제출했다.'});
    const bad=it.filter(x=>x.r<1).sort((a,b)=>a.r-b.r).slice(0,2).map(x=>({text: x.key==='func' && x.capped ? '추천 논거를 그대로 써서 고유 기능 점수가 2점으로 제한되었다. 자기 말로 다듬어 보자.' : tips[x.key]}));
    while(bad.length<2) bad.push({text: bad.length===0 ? '추천 논거를 넘어 실제 시기별 사례(예: 태종·세종 때의 운영 변화)를 더해 보자.' : '상대 기구의 입장에서 가장 강한 반론을 먼저 떠올려 보자.'});
    return { good, bad };
  }

  // ===== 원격 모둠(참여 코드) — 호스트 =====
  startHost(){
    if(this.peer || typeof window==='undefined') return;
    const P=window.Peer; if(!P){ this.setState({netErr:'연결 모듈을 불러오지 못했습니다. 인터넷 연결을 확인하세요.'}); return; }
    const code=String(Math.floor(100000+Math.random()*900000));
    const peer=new P('joseon-eojeon-'+code); this.peer=peer; this.conns={}; this.lastSent={};
    peer.on('open',()=>this.setState({netReady:true, netErr:''}));
    peer.on('disconnected',()=>{ try{ if(!peer.destroyed) peer.reconnect(); }catch(_){} });
    peer.on('error',e=>{ if(e && e.type==='unavailable-id'){ try{peer.destroy();}catch(_){} this.peer=null; this.startHost(); } else this.setState({netErr:'연결 오류: '+((e&&e.type)||e)}); });
    peer.on('connection',conn=>{ conn.on('data',d=>{ try{ this.onMsg(conn,d); }catch(err){ console.error(err); } }); conn.on('close',()=>{ if(conn.cid && this.conns[conn.cid]===conn) delete this.conns[conn.cid]; this.forceUpdate(); }); });
    this.setState({code, netReady:false});
  }
  stopHost(){ try{ this.peer && this.peer.destroy(); }catch(_){} this.peer=null; this.conns={}; }
  onMsg(conn,d){
    const s=this.state; if(!d || !d.t) return;
    if(d.t==='join'){
      conn.cid=d.cid; this.conns[d.cid]=conn; this.lastSent[d.cid]='';
      let ti=s.teams.findIndex(t=>t.cid===d.cid);
      const nm=String(d.name||'').trim().slice(0,12);
      if(ti<0 && nm){ const k=s.teams.findIndex(t=>t.name===nm && !(t.cid && this.conns[t.cid] && this.conns[t.cid]!==conn && this.conns[t.cid].open)); if(k>=0 && s.maxStep>=3){ ti=k; this.updTeam(k,()=>({cid:d.cid})); } }
      if(ti>=0){ conn.send({t:'rejoined'}); if(s.screen>=3) this.setState(st=>({log: st.screen===4 ? [...st.log, this.pushKing(`${st.teams[ti].name}이(가) 다시 자리에 돌아왔노라.`)] : st.log})); this.forceUpdate(); return; }
      if(ti<0){
        if(s.maxStep>=3){ conn.send({t:'err', msg:'이미 토론 준비가 시작되어 새로 참가할 수 없습니다.'}); return; }
        if(s.teams.length>=10){ conn.send({t:'err', msg:'참가 팀이 10팀으로 가득 찼습니다.'}); return; }
        const name=String(d.name||'').trim().slice(0,12) || `${s.teams.length+1}팀`;
        this.setState({teams:[...s.teams, {...this.newTeam(name), cid:d.cid}]});
      }
      return;
    }
    const ti=s.teams.findIndex(t=>t.cid===conn.cid); if(ti<0) return;
    const t=s.teams[ti], own=this.ownerMap();
    if(d.t==='pick'){ if(s.maxStep>=4) return; if(own[d.org]!==undefined && own[d.org]!==ti) return; this.updTeam(ti,()=>({org:d.org})); }
    else if(d.t==='ans'){ if(s.maxStep>=4) return; this.updTeam(ti,x=>({ans:{...x.ans,[d.key]:String(d.val||'')}})); }
    else if(d.t==='speech'){ if(s.maxStep>=4) return; this.updTeam(ti,()=>({speech:String(d.val||'')})); }
    else if(d.t==='submit'){
      const cur=this.queue(s.round)[s.turnIdx]; if(s.screen!==4 || !cur || cur.team!==ti || cur.kind!==d.kind) return;
      if(d.kind==='p1') this.submitP1(d.text);
      else if(d.kind==='p2a' || d.kind==='p2b') this.submitResp(d.kind, d.text||'');
      else if(d.kind==='p2act') this.submitP2({target:d.target, type:d.type==='옹호'?'옹호':'반박', text:d.text||''});
    }
    else if(d.t==='council'){ if(s.screen===4) this.openCouncil(ti); }
    else if(d.t==='ask'){ if(s.council && s.council.team===ti) this.councilAsk(d.text); }
    else if(d.t==='endCouncil'){ if(s.council && s.council.team===ti) this.closeCouncil(); }
  }
  clientView(ti){
    const s=this.state, C=this.constructor, t=s.teams[ti]; if(!t) return null;
    const o=this.org(t.org), own=this.ownerMap();
    const phase=['lobby','lobby','select','prep','debate','verdict','result'][s.screen]||'lobby';
    const v={phase, name:t.name, org:t.org||null, orgName:o?o.name:'', title:o?o.title:'', hanja:o?o.hanja:''};
    if(phase==='select' || phase==='lobby') v.orgs=C.ORGS.map(x=>({id:x.id, name:x.name, hanja:x.hanja, cat:x.cat, one:x.one, taken: own[x.id]!==undefined && own[x.id]!==ti, mine:t.org===x.id}));
    const fmt=n=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;
    if(phase==='prep' && o){
      v.prep={ timer:fmt(s.timeLeft), questions:C.QUESTIONS, detail:o.detail, status:o.status, relation:o.relation, modern:o.modern,
        clues:[`실마리 낱말: ${o.keys.slice(0,2).join(', ')} …`,'이 기구가 없으면 누가, 무엇이 곤란해질까?',`공격해 올 만한 기구: ${[...new Set(o.counters.map(c=>this.org(c.by).name))].join(', ')} — 무엇이 다른가?`,'성리학의 어떤 가치(왕도·민본·덕치·명분)와 닿아 있는가?','겸직·절감 효과·더 큰 손실 중 무엇을 근거로 삼을까?'],
        built: this.makeSpeech(t), ans: t.ans, speech: t.speech };
    }
    if(phase==='debate' && o){
      const qu=this.queue(s.round), cur=qu[s.turnIdx]; const busy=!!(s.typing||s.thinking||(s.inbox&&s.inbox.length));
      const kings=s.log.filter(e=>e.kind==='king');
      const mine = cur && cur.team===ti && !busy && !s.council;
      const cMax=Math.max(0,Number(this.props&&this.props.councilMax)||2), used=(s.councilUsed||{})[ti]||0;
      v.debate={ round:['','첫째 진언','둘째 논박','셋째 결언'][s.round], timer:fmt(s.roundLeft), kingLine: kings.length?kings[kings.length-1].text:'',
        recent: s.log.slice(-6).map((e,k,arr)=>{ const gi=s.log.length-arr.length+k; const typing=s.typing && s.typing.i===gi; return { id:gi, kind:e.kind, label: e.kind==='king'?'연산군':(e.kind==='player'?`${this.org(e.org).title} (${(s.teams[e.team]||{}).name})`:this.org(e.org).title), text: typing ? e.text.slice(0,s.typing.n) : e.text, typing }; }),
        thinking: s.thinking ? (s.thinking.org ? `${this.org(s.thinking.org).title}${this.josa(this.org(s.thinking.org).title,'이','가')} 아뢸 말을 가다듬고 있습니다` : '연산군이 좌중을 둘러봅니다') : '',
        mission: this.missionText(t.mission),
        turn: mine ? { kind:cur.kind, key:`${s.round}-${s.turnIdx}`, attack:cur.attack||'', by: cur.by?this.org(cur.by).title:'', draft: cur.kind==='p1' ? (s.round===1 ? (t.speech||this.makeSpeech(t)) : '') : '', targets:C.ORGS.filter(x=>x.id!==o.id).map(x=>({id:x.id,name:x.name})) } : null,
        council: s.council && s.council.team===ti ? { chat:s.council.chat, left:fmt(s.council.left) } : null,
        otherCouncil: !!(s.council && s.council.team!==ti),
        councilLeft: Math.max(0,cMax-used), canCouncil: !s.council && used<cMax };
    }
    if(phase==='verdict' || phase==='result'){
      const vv=this.verdict(); const sc=this.scoreTeam(t);
      const ok=this.missionDone(t,vv), win=!vv.abs.some(r=>r.o.id===t.org); v.result={ abolished: vv.abs.map(r=>r.o.name).join('·'), win: win&&ok, survived: win, mission:this.missionText(t.mission), missionOk:ok, grade: win&&ok?'승리':'패배', score: sc.keep };
      if(o) v.check={ quiz:this.quizSet(o), essay:this.essaySet()[0], goalText:'정치 제도는 시대적 맥락과 정치 상황에 따라 형성·변화함을 이해한다.' };
    }
    return v;
  }
  broadcast(){
    if(!this.peer) return;
    this.state.teams.forEach((t,ti)=>{ const c=t.cid && this.conns[t.cid]; if(!c || !c.open) return;
      const v=this.clientView(ti); const j=JSON.stringify(v); if(this.lastSent[t.cid]===j) return; this.lastSent[t.cid]=j; try{ c.send({t:'view', v}); }catch(_){} });
  }

  renderVals(){
    const C=this.constructor, S=C.SCORING, s=this.state, T=s.teams, isRemote=s.mode==='remote', isGroup=s.mode==='group'||isRemote, own=this.ownerMap();
    const steps=C.STEPS.map((label,i)=>({ label, num:i+1, disabled:i>s.maxStep, go:()=>this.go(i),
      bg: i===s.screen?'linear-gradient(#9b1010,#650606)':'transparent', fg: i===s.screen?'#f8ecc8':(i<=s.maxStep?'#f3e2b3':'#7d6f5c'), bd: i===s.screen?'#D4AF37':(i<=s.maxStep?'rgba(212,175,55,.5)':'rgba(212,175,55,.18)') }));
    // 선택
    const selLocked=s.maxStep>=4, at=T[s.activeTeam]||{name:''};
    const cards=C.ORGS.map(o=>{ const ow=own[o.id]; const other=ow!==undefined && ow!==s.activeTeam; const sel=s.pending===o.id; const mine=ow===s.activeTeam && ow!==undefined;
      return { ...o, portrait:window.__res('off-'+o.id,`art/off-${o.id}.jpg`), onClick:()=>this.pick(o.id), disabled:selLocked||other, bd: sel?'#D4AF37':(mine?'#2E6B5E':'#a88a5a'), sh: sel?'0 0 0 3px #D4AF37,0 8px 18px rgba(80,50,10,.35)':(mine?'0 0 0 2px #2E6B5E':'0 2px 6px rgba(80,50,10,.18)'), bg: sel?'linear-gradient(#fffaf0,#f6e9c8)':'linear-gradient(#fbf5e6,#efe3c6)', op: other?0.45:1, hasTag: ow!==undefined, tag: ow!==undefined ? (isGroup?`${T[ow].name} 선택`:'선택한 기구') : '' }; });
    const pend=this.org(s.pending)||{}; const pendPortrait=s.pending?window.__res('off-'+s.pending,`art/off-${s.pending}.jpg`):'';
    const allAssigned=T.length>0 && T.every(t=>t.org);
    const teamRows=T.map((t,i)=>({ num:i+1, name:t.name, lock:selLocked, onName:e=>{ const v=e.target.value; this.updTeam(i,()=>({name:v})); }, status: t.org?`${this.org(t.org).name} 선택`:'아직 선택 안 함', onActivate:()=>this.setState({activeTeam:i, pending:t.org||null}), bg:i===s.activeTeam?'#8B0000':'#fbf4e2', fg:i===s.activeTeam?'#f8ecc8':'#8B0000', bd:i===s.activeTeam?'#D4AF37':'#a88a5a', btnLabel:i===s.activeTeam?'선택 중':'이 팀 차례로' }));
    // 준비
    const pt=T[s.prepTeam]||T[0]||this.newTeam(''), po=this.org(pt.org)||C.ORGS[0];
    const prepLocked=s.maxStep>=4 || isRemote;
    const info=o=>[{label:'한 줄 기능',text:o.one},{label:'상세 기능',text:o.detail},{label:'제도적 위상',text:o.status},{label:'다른 기구와의 관계',text:o.relation},{label:'폐지 시 예상 문제',text:o.problem}];
    const q=s.conceptQ.trim();
    const conceptList=C.CONCEPTS.filter(c=>!q || this.has(c.name+c.desc+c.link,q));
    const questions=C.QUESTIONS.map((text,k)=>{ const key='q'+(k+1), v=pt.ans[key]||'', len=this.norm(v).length;
      return { num:k+1, text, value:v, onChange:e=>{ const val=e.target.value; this.updTeam(s.prepTeam,t=>({ans:{...t.ans,[key]:val}})); }, count:len,
        status: len===0?'빈칸':(len<S.minLen?'20자 미만 — 이 항목은 채점 시 0점':'채점 가능'), sc: len===0?'#8B0000':(len<S.minLen?'#7a5200':'#2E6B5E') }; });
    const blanks=T.map(t=>({t, n:Object.values(t.ans).filter(v=>!v.trim()).length})).filter(x=>x.n>0);
    const blankNote = isGroup ? `빈칸 안내: ${blanks.map(x=>`${x.t.name} ${x.n}개`).join(', ')}. 빈칸이 있어도 입장할 수 있지만, 빈 문항은 채점에서 0점입니다.` : `빈칸이 ${blanks[0]?blanks[0].n:0}개 있습니다. 그대로 입장할 수 있지만, 빈 문항은 채점에서 0점입니다.`;
    const mm=Math.floor(s.timeLeft/60), ss=s.timeLeft%60;
    const tabsDef=[['A','A. 내 기구'],['B','B. 다른 기구'],['C','C. 개념 사전'],['D','D. 논거 작성']];
    const compareRows=C.ORGS.map(o=>({ ...o, need:o.args[0], mine: o.id===pt.org?'· 내 기구':'', rowBg: o.id===pt.org?'rgba(46,107,94,.12)':'transparent', bd: o.id===pt.org?'var(--teal)':'rgba(139,0,0,.22)', onClick:()=>this.setState({modalOrg:o.id}) }));
    // 토론
    const qu=this.queue(s.round), cur=qu[s.turnIdx];
    const typingE = s.typing ? s.log[s.typing.i] : null;
    const busy = !!(s.typing || s.thinking || (s.inbox && s.inbox.length));
    const spk = s.thinking ? s.thinking.org : (typingE ? typingE.org : (cur?cur.org:null)), done=new Set(s.log.filter(e=>e.org).map(e=>e.org));
    const seats=C.ORGS.map(o=>{ const ow=own[o.id]; const on=o.id===spk;
      return { hanja:o.hanja, av:window.__res('av-'+o.id,`art/av-${o.id}.jpg`), name:o.name, owner: ow!==undefined ? `${o.title} · ${T[ow].name}` : `${o.title} · 자동 진행`, bg: on?'linear-gradient(#fff3c8,#f0d98a)':(ow!==undefined?'linear-gradient(#fbf2dc,#efd9c8)':'linear-gradient(#f4ead3,#e6d8b8)'), bd: on?'#D4AF37':(ow!==undefined?'#8B0000':'#8a6a3a'), sh: on?'0 0 0 2px #D4AF37,0 0 18px rgba(212,175,55,.55)':'none' }; });
    const logView=s.log.map(e=>{
      if(e.kind==='king') return { align:'center', lAlign:'center', lbg:'#3d0603', bg:'#24160f', fg:'#f3e2b3', bd:'rgba(212,175,55,.7)', lc:'#D4AF37', label:'왕 (진행)', text:e.text };
      const o=this.org(e.org);
      if(e.kind==='player') return { align:'flex-end', lAlign:'end', lbg:'#7a0c0c', bg:'linear-gradient(160deg,#fbf2dc,#f0e2c2)', fg:'#1A1A1A', bd:'#8B0000', lc:'#f8ecc8', label:`${o.name} 대표 (플레이어 · ${(T[e.team]||{}).name})`, text:e.text };
      return { align:'flex-start', lAlign:'start', lbg:'#140c09', bg:'linear-gradient(160deg,#ece8de,#dcd6c8)', fg:'#1A1A1A', bd:'#8a8270', lc:'#f3e2b3', label:`${o.name} 대표 (자동 진행)`, text:e.text }; });
    const av=id=>id?window.__res('av-'+id,`art/av-${id}.jpg`):window.__res('av-king','art/av-king.jpg');
    const logList=s.log.map((e,i)=>{ const o=e.org?this.org(e.org):null;
      const text = (s.typing && s.typing.i===i) ? e.text.slice(0,s.typing.n) : e.text;
      const oi = o ? C.ORGS.indexOf(o) : 0;
      return { isKing:e.kind==='king', isAI:e.kind==='ai', isPlayer:e.kind==='player', text, typingOn: !!(s.typing && s.typing.i===i),
        label: e.kind==='king' ? '연산군' : (e.kind==='player' ? `${o.title} · ${(T[e.team]||{}).name} (플레이어)` : `${o.title} (자동 진행)`),
        hanja: o ? o.hanja : '王', av: av(o&&o.id) }; });
    const thinkOrg = s.thinking && s.thinking.org ? this.org(s.thinking.org) : null;
    const ti=cur && cur.team!==undefined ? cur.team : 0, d=s.drafts[ti]||{}, curOrg=this.org(cur&&cur.org)||C.ORGS[0];
    const bgmMode = s.screen===4 ? 'tense' : (s.screen>=5 ? 'solemn' : 'calm');
    if(this.bgm && window.GugakBGM && window.GugakBGM.setMode && this.bgmMode!==bgmMode){ this.bgmMode=bgmMode; window.GugakBGM.setMode(bgmMode); }
    // 교지(판정문) 줄글
    const vv=this.verdict(), AB=vv.abs, abIds=AB.map(r=>r.o.id), abNames=AB.map(r=>r.o.name).join('·');
    const absorb=id=>{ const c=(C.ABSORB[id]||[]).find(([to])=>!abIds.includes(to)); return c ? c[1] : '그 맡던 일은 남은 관청이 나누어 맡도록 하라'; };
    const edict=[];
    edict.push({text:'과인이 나라의 곳간이 비어 감을 근심하여 조정의 여러 기구 가운데 몇을 덜고자 하였노라. 이에 열 기구의 대표가 어전에 나아와 저마다 그 쓰임을 아뢰었느니라.'});
    edict.push({text:'경들이 아뢴 말 가운데 그 관청만의 소임을 분명히 밝힌 것은 존속의 근거로 삼고, 다른 관청과 소임이 겹친다는 지적을 받고도 그 다름을 넉넉히 밝히지 못한 것은 혁파의 근거로 삼았노라.'});
    AB.forEach(r=>{ const nm=r.o.name, js=this.josa(nm,'은','는'), byT=r.sc.by.map(b=>this.org(b).title);
      const why = r.hits ? ((byT.length? byT.join('·')+this.josa(byT[byT.length-1],'으로','로')+'부터 ' : '')+'그 소임이 다른 관청과 겹친다는 지적을 받았으나, '+(r.sc.defs<r.hits?'그 지적을 다 물리치지 못하였고':'답한 말이 그 관청만의 소임을 넉넉히 드러내지 못하였고'))
                       : '그 관청만의 소임을 밝힌 말이 다른 관청에 미치지 못하였고';
      edict.push({text: nm+js+' '+why+', 그 일은 다른 관청이 맡을 수 있다고 보았노라.'}); });
    edict.push({text:'하여 '+abNames+' '+AB.length+'곳을 혁파하노니, '+AB.map(r=>absorb(r.o.id)).join('. ')+'.'});
    edict.push({text:'다만 이는 이번 어전회의에 한한 처분이니, 남은 기구의 신료들은 더욱 맡은 바에 힘써 나라를 바로 세우라. 이에 교시하노라.'});
    const dKey=s.round===1?'r1':'r3';
    const roundNames=['','첫째 진언(陳言) · 입론','둘째 논박(論駁) · 반박과 재반론','셋째 결언(結言) · 최종 변론'];
    // 판정
    const v=vv, abo=AB[0].o;
    const rankOf=id=>(v.sorted.find(r=>r.o.id===id)||{}).rank||0;
    const vReason='혁파 지수 = 혁파 권점(●) − 존속 권점(○). 이 값이 큰 순서대로 '+AB.length+'곳을 골랐다: '+AB.map(r=>r.o.name+'(● '+r.cut+' − ○ '+r.keep+' = '+r.idx+')').join(', ')+'.'+(v.tie?' 값이 같으면 ●이 많은 쪽, 그래도 같으면 ○이 적은 쪽, 그래도 같으면 기구 목록 순서를 따랐다.':'');
    const vSummary=[
      {text:'존속 권점(○, 최대 10개): 진언·결언에서 ① 그 기구만의 고유한 일을 밝혔는지(최대 3) ② 없을 때 생길 문제를 말했는지(최대 2) ③ 다른 기구와 무엇이 다른지 짚었는지(최대 2) ④ 통치 이념이나 재정과 연결했는지(1) ⑤ 기능이 겹친다는 지적에 차이를 들어 답했는지(최대 2) ⑥ 다른 기구의 옹호를 받았는지(1)'},
      {text:'혁파 권점(●): 둘째 논박에서 “기능이 겹친다”는 타당한 지적을 받을 때마다 ●● (최대 3번), 다른 기구의 일을 자기 일처럼 말한 곳마다 ●'},
      {text:'자동 진행 기구도 사람 플레이어와 똑같이, 토론에서 실제로 한 말만 가지고 채점했다.'}
    ];
    const vOverlap=AB.map(r=>{ const byN=r.sc.by.map(b=>this.org(b).name); return r.o.name+': '+(r.hits ? byN.join('·')+(byN.length?'에게서 ':'')+'기능이 겹친다는 지적을 '+r.hits+'번 받았고, 차이를 들어 답한 것은 '+r.sc.defs+'번이었다.' : '기능 중복 지적은 받지 않았지만, 존속 권점이 '+r.keep+'개로 적었다.'); }).join('  ');
    const vImpact=T.filter(t=>t.org).map(t=>{ const r=v.rows.find(x=>x.o.id===t.org);
      return {text: t.name+'('+r.o.name+'): ○ '+r.keep+'개 · ● '+r.cut+'개 → 혁파 지수 '+r.idx+' (10곳 가운데 '+rankOf(t.org)+'번째로 높음, 위의 '+AB.length+'곳이 혁파). '+(abIds.includes(t.org)?'혁파되었다.':'살아남았다.')}; });
    const scaleRows=v.sorted.map(r=>({ rank:r.rank, name:r.o.name, owner: r.ti!==undefined ? T[r.ti].name : '자동 진행', keep:'○'.repeat(r.keep)+' '+r.keep, cut:(r.cut?'●'.repeat(r.cut)+' ':'')+r.cut, hits:r.hits, calc: r.cut+' − '+r.keep+' = '+r.idx, bg: abIds.includes(r.o.id)?'#8B0000':(r.ti!==undefined?'#f3dccf':'#fbf4e2'), fg: abIds.includes(r.o.id)?'#F5F2EB':'#1A1A1A' }));
    const scoreDetail=T.filter(t=>t.org).map(t=>{ const sc=this.scoreTeam(t); return { title: t.name+'의 존속 권점 (○ '+sc.keep+'개)', text: sc.items.map(i=>i.label+' '+i.got+'/'+i.max).join(' · ') + (sc.mis.length?' · 기능 혼동 ● '+sc.mis.length:'') }; });
    const rt=T[s.resultTeam]||T[0]||this.newTeam(''), ro=this.org(rt.org)||C.ORGS[0], rsc=this.scoreTeam(rt), fb=this.feedback(rt,rsc), surv=!abIds.includes(rt.org);
    const mOk=this.missionDone(rt,vv), win=surv&&mOk, grade= win?'승리':'패배';
    const rInterp=[]; if(rt.r2 && rt.r2.target && rt.r2.type==='반박' && !rt.r2.valid && this.norm(rt.r2.text).length>=S.minLen) rInterp.push({text: this.org(rt.r2.target).name+'에 대한 반박은 사실에 근거했을 수 있으나, 실제로 기능이 겹치는 곳을 짚지 않아 권점에 넣지 않았다. 어떤 기구와 기능이 겹치는지 구체적으로 짚어 보자.'});
    const logText=s.log.map(e=>e.text).join(' ');
    const tagSet=new Set([...ro.tags,...AB.flatMap(r=>r.o.tags)]);
    const rConcepts=C.CONCEPTS.filter(c=>tagSet.has(c.name) || this.has(logText,c.name.replace(/\(.*\)/,'')));
    const teamResults=T.map((t,i)=>{ const sv=!abIds.includes(t.org), ok=this.missionDone(t,vv); return { name:t.name, org:(this.org(t.org)||{}).name, score:this.scoreTeam(t).keep, status: (sv&&ok?'승리':'패배') + (sv?' · 생존':' · 혁파') + (ok?' · 미션 달성':' · 미션 실패'), sc: sv&&ok?'#2E6B5E':'#8B0000', bd: i===s.resultTeam?'#D4AF37':'#8a6a3a', onClick:()=>this.setState({resultTeam:i}) }; });
    const tabBtn=(on)=>({ bg:on?'linear-gradient(#2a1a12,#140c09)':'transparent', fg:on?'#f3e2b3':'#3a2a1c', bd:on?'#D4AF37':'rgba(90,60,30,.45)' });
    this.ensureTimers(); this.scrollLog();
    if(s.mode==='remote' && !this.peer && !s.netErr) this.startHost();
    if(this.peer && !this.bt) this.bt=setTimeout(()=>{ this.bt=null; this.broadcast(); },180);
    const rmm=Math.floor(s.roundLeft/60), rss=s.roundLeft%60;
    const kings=s.log.filter(e=>e.kind==='king');
    const fmtT=(n)=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;

    // 숙의(타임) 힌트: 1회차는 실마리, 2회차는 예상 공격
    const cTeam = s.council ? T[s.council.team] : null, cOrg = cTeam ? this.org(cTeam.org) : null;
    const councilHints = !cOrg ? [] : (s.council.n===1
      ? [{title:'고유 기능 실마리', text:`이 낱말들을 넣어 말해 보라: ${cOrg.keys.slice(0,4).join(' · ')}`},{title:'다른 기구와의 관계', text:cOrg.relation},{title:'폐지되면?', text:cOrg.problem}]
      : [{title:`예상 공격 (${this.org(cOrg.counters[1].by).name})`, text:cOrg.counters[1].attack},{title:'대응 실마리', text:cOrg.counters[1].reply},{title:'재정 논거', text:cOrg.finance}]);
    const myTi = T.findIndex(t=>t.org===(cur&&cur.org));
    const ctrTeam = cur && cur.team!==undefined ? cur.team : (isGroup ? -1 : 0);
    const cMax=Math.max(0,Number(this.props&&this.props.councilMax)||2), cUsed=(s.councilUsed||{})[ctrTeam]||0;
    // 준비 탭 실마리(완성 문장 대신 생각할 거리)
    const clue=[`실마리 낱말: ${po.keys.slice(0,2).join(', ')} …`,`이 기구가 없으면 누가, 무엇이 곤란해질까?`,`공격해 올 만한 기구: ${[...new Set(po.counters.map(c=>this.org(c.by).name))].join(', ')} — 무엇이 다른가?`,'성리학의 어떤 가치(왕도·민본·덕치·명분)와 닿아 있는가?','겸직·절감 효과·더 큰 손실 중 무엇을 근거로 삼을까?'];
    // 확인 문제: 내용 점검 3 + 학습목표 선택형 1 + 서술형 1 (원격 모둠 기기에도 같은 문제를 보낸다)
    const QS=this.quizSet(ro), ES=this.essaySet();
    const mkQ=(x,qi,num)=>{ const pick=s.quiz[qi];
      return { num, q:x.q, box:x.box, hasBox:!!x.box, answered: pick!==undefined, why:x.why, verdict: pick===x.ans?'정답':'다시 생각해 보자',
        opts: x.opts.map((text,j)=>({ text, onClick:()=>this.setState(st=>({quiz:{...st.quiz,[qi]:j}})),
          bg: pick===undefined?'#fbf4e2':(j===x.ans?'#2E6B5E':(j===pick?'#8B0000':'#fbf4e2')), fg: pick!==undefined && (j===x.ans||j===pick)?'#F5F2EB':'#1A1A1A' })) }; };
    const quiz=QS.slice(0,3).map((x,i)=>mkQ(x,i,i+1)), goalQuiz=[mkQ(QS[3],3,1)];

    const essays=ES.map((e,i)=>{ const v=(s.essay||{})[e.id]||'', open=!!(s.essayOpen||{})[e.id];
      return { num:i+1, q:e.q, cond:e.cond, value:v, count:this.norm(v).length, model:e.model, open, btn: open?'예시 답안 닫기':'예시 답안·점검 기준 보기',
        onChange:ev=>{ const val=ev.target.value; this.setState(st=>({essay:{...(st.essay||{}),[e.id]:val}})); },
        toggle:()=>this.setState(st=>({essayOpen:{...(st.essayOpen||{}),[e.id]:!open}})),
        checks:e.checks.map(x=>({text:x.text, mark: v.trim() && x.keys.some(k=>this.has(v,k)) ? '✔' : '○'})) }; });
    const gm=cTeam && cTeam.mission, gmo=gm && gm.org ? this.org(gm.org) : null;
    const misQ=!gm ? null : gm.type==='ally' ? `${gmo.name}${this.josa(gmo.name,'과','와')} 함께 살아남으려면?` : gm.type==='topple' ? `${gmo.name}의 약점은 무엇인가?` : gm.type==='persuade' ? '어느 기구를 반박해야 전하께서 동의하실까?' : '존속 권점을 7개 넘게 받으려면?';
    const joinBase = String((this.props&&this.props.joinUrl)||'').trim(); const remoteUrl = joinBase ? joinBase + (joinBase.includes('?')?'&':'?') + 'code=' + (s.code||'') : '';
    return {
      hasJoinUrl: !!joinBase, noJoinUrl: !joinBase, qrSrc: joinBase ? 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data='+encodeURIComponent(remoteUrl) : '', isRemote, notRemote: !isRemote, localGroup: isGroup && !isRemote, hostCode: s.code||'······', netReady: !!s.netReady, netErr: s.netErr||'', remoteUrl, joinedCount: T.length,
      lobbyTeams: T.map(t=>({ name:t.name, org: t.org?this.org(t.org).name:'기구 고르는 중…', on: !!(t.cid && this.conns && this.conns[t.cid] && this.conns[t.cid].open), dot: (t.cid && this.conns && this.conns[t.cid] && this.conns[t.cid].open)?'#7fd39a':'#b0a28a' })),
      startRemote:()=>this.startMode('remote'), startLocalGroup:()=>this.startMode('group'),
      remoteWait: isRemote && !!cur && cur.team!==undefined && !busy, remoteWaitText: cur && cur.team!==undefined && T[cur.team] ? `${T[cur.team].name}(${curOrg.title})의 기기에서 입력을 기다리는 중입니다…`+((T[cur.team].cid && this.conns && this.conns[T[cur.team].cid] && this.conns[T[cur.team].cid].open)?'':' (연결 끊김 — 재접속을 기다리거나 건너뛰세요)') : '', skipTurn:()=>this.skipTurn(),
      missionChip: s.mode==='single' && T[0] ? this.missionText(T[0].mission) : '', showMissionChip: s.mode==='single' && !!(T[0]&&T[0].mission),
      showMissionBtn: s.mode==='group' && !!cur && cur.team!==undefined && !busy, missionBtn: cur && cur.team!==undefined && T[cur.team] ? `${T[cur.team].name}의 히든 미션 확인` : '', openMission:()=>this.setState({missionView: cur && cur.team}), 
      missionModal: s.missionView!=null && s.missionView!==false && !!T[s.missionView], missionModalTeam: T[s.missionView]?T[s.missionView].name:'', missionModalText: T[s.missionView]?this.missionText(T[s.missionView].mission):'', closeMission:()=>this.setState({missionView:null}),
      councilChat: s.council ? s.council.chat.map(m=>({ who:m.who==='나'?'대표':m.who, text:m.text, me:!!m.me, al: m.me?'flex-end':'flex-start', bg: m.me?'#fbf0d6':'#ece6d8', bd: m.me?'#8B0000':'#8a8270' })) : [],
      councilDraft: s.council ? (s.council.draft||'') : '', onCouncilDraft:e=>this.setState({council:{...s.council, draft:e.target.value}}), sendCouncil:()=>this.councilAsk(s.council&&s.council.draft),
      councilLocalInput: !!s.council && !isRemote, councilQs: ['우리 기구의 고유한 일은?','없어지면 무엇이 곤란해지나?','누가 우리 일을 대신하겠다고 나설까?','오늘날로 치면 어떤 기관인가?', misQ].filter(Boolean).map(q=>({q, onClick:()=>this.setState({council:{...s.council, draft:q}})})),
      ttsLabel: this.tts ? '음성 끄기' : '음성 켜기', ttsDot: this.tts ? '#7fd39a' : '#6b5a4c', toggleTts:()=>this.toggleTts(),
      councilOpen: !!s.council, councilTeam: cTeam?cTeam.name:'', councilOrg: cOrg?cOrg.name:'', councilLeft: s.council?fmtT(s.council.left):'', councilN: s.council?s.council.n:0, councilHints, closeCouncil:()=>this.closeCouncil(),
      canCouncil: !isRemote && ctrTeam>=0 && cUsed<cMax && !s.council, councilBtn:`숙의 청하기 (${Math.max(0,cMax-cUsed)}회 남음)`, askCouncil:()=>this.openCouncil(ctrTeam),
      clueList: clue.map(text=>({text})), showHints:s.showHints, toggleHints:()=>this.setState({showHints:!s.showHints}), hintBtn: s.showHints?'실마리 숨기기':'실마리 보기',
      quiz, quizScore: `${QS.slice(0,3).filter((x,i)=>s.quiz[i]===x.ans).length} / 3`,
      bgmLabel: this.bgm ? '배경음악 끄기' : '배경음악 켜기', bgmDot: this.bgm ? '#7fd39a' : '#6b5a4c', bgmOn: !!this.bgm, toggleBgm:()=>this.toggleBgm(),
      roundTimerText: fmtT(s.roundLeft), roundTimerBtn: s.roundOn ? '일시정지' : '재개', roundTimerColor: s.roundLeft<=30 ? '#ff9b85' : '#f3e2b3',
      toggleRoundTimer:()=>this.setState({ roundOn: s.roundLeft>0 ? !s.roundOn : false }), extendRound:()=>this.setState({ roundLeft:s.roundLeft+60, roundUp:false, roundOn:true }), roundUp:s.roundUp,
      kingLine: kings.length ? kings[kings.length-1].text : '어전회의를 시작한다.',
      roundDots: qu.map((x,i)=>({ bg: i<s.turnIdx ? '#D4AF37' : (i===s.turnIdx ? '#f3e2b3' : 'transparent'), sz: i===s.turnIdx ? '11px' : '8px' })),
      advanceNow:()=>this.advance(), 
      polishDraft:()=>this.updDraft(ti,{[dKey]: this.say(d[dKey]||'')}),
      polishSpeech:()=>this.updTeam(s.prepTeam,t=>({speech:this.say(t.speech)})),
      steps, askReset:()=>this.setState({confirmReset:true, pendingMode:null}), cancelReset:()=>this.setState({confirmReset:false, pendingMode:null}), doReset:()=>this.doReset(), confirmOpen:s.confirmReset,
      isStart:s.screen===0, isIntro:s.screen===1, isSelect:s.screen===2, isPrep:s.screen===3, isDebate:s.screen===4, isVerdict:s.screen===5, isResult:s.screen===6, isGroup,
      startSingle:()=>this.startMode('single'), startGroup:()=>this.startMode('group'), openPreview:()=>this.setState({preview:true}),
      inProgress: !!s.mode && s.maxStep>=1, resume:()=>this.go(s.maxStep),
      groupRule: isGroup ? '모둠 모드에서는 각 모둠이 자기 기구의 생존과 히든 미션으로 결과를 받는다.' : '',
      modeLabel: isGroup ? `모둠 모드 (${T.length}팀)` : '싱글 모드', goSelect:()=>this.go(2),
      selLocked, cards, pend, pendPortrait, hasPending:!!s.pending, confirmPick:()=>this.confirmPick(), cancelPick:()=>this.setState({pending:null}), openPendDetail:()=>this.setState({modalOrg:s.pending}),
      confirmLabel: isGroup ? `${at.name}: 이 기구의 대표로 참여하기` : '이 기구의 대표로 참여하기',
      teamRows, teamCount:T.length, teamMinus:()=>this.setTeamCount(T.length-1), teamPlus:()=>this.setTeamCount(T.length+1), activeTeamName:at.name,
      showToPrep: (isGroup && allAssigned && (!isRemote || T.length>=1)) || (!isGroup && selLocked), toPrepLabel: selLocked?'토론 준비로 돌아가기':'모든 팀 선택 완료 — 토론 준비 시작', goPrep:()=>this.goPrep(),
      prepTeams: T.map((t,i)=>({ label:`${t.name} · ${(this.org(t.org)||{}).name||''}`, onClick:()=>this.setState({prepTeam:i}), bg: i===s.prepTeam?'#8B0000':'#140c09', dfg:'#f3e2b3' })),
      po, poPortrait:window.__res('off-'+po.id,`art/off-${po.id}.jpg`), prepTeamName:pt.name, canReselect: !isRemote && s.maxStep<4, reselect:()=>this.go(2), timerText:`${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`, timerColor: s.timeLeft<=60?'#ff9b85':'#f3e2b3',
      timerBtn: s.timerOn?'일시정지':'시작', toggleTimer:()=>this.setState(st=>({timerOn: st.timeLeft>0 ? !st.timerOn : false})),
      extendTimer:()=>this.setState(st=>({timeLeft:st.timeLeft+120, timeUp:false})), timeUp:s.timeUp,
      tabs: tabsDef.map(([k,label])=>({ label, onClick:()=>this.setState({prepTab:k}), ...tabBtn(s.prepTab===k) })),
      tabA:s.prepTab==='A', tabB:s.prepTab==='B', tabC:s.prepTab==='C', tabD:s.prepTab==='D',
      myInfo:info(po).slice(0,4), myArgs:po.args.map(text=>({text})), myCounters:po.counters.map(c=>({...c, byName:this.org(c.by).name})), myTags:po.tags.map(text=>({text})),
      compareRows, conceptQ:s.conceptQ, onConceptQ:e=>this.setState({conceptQ:e.target.value}), conceptList, noConcept:conceptList.length===0,
      prepLocked, questions, usedSuggest:pt.sugg,
      fillSuggest:()=>{ const sg=this.suggest(po); this.updTeam(s.prepTeam,()=>({ans:{...sg}, sugg:true})); },
      buildSpeech:()=>this.updTeam(s.prepTeam,t=>({speech:this.makeSpeech(t)})),
      speech:pt.speech, onSpeech:e=>{ const val=e.target.value; this.updTeam(s.prepTeam,()=>({speech:val})); },
      hasBlanks:blanks.length>0, blankNote, enterDebate:()=>this.enterDebate(), enterLabel: prepLocked?'토론장으로 돌아가기':'준비 완료 및 토론 입장',
      roundLabel:roundNames[s.round], turnLabel: cur ? `순서 ${s.turnIdx+1} / ${qu.length} · 남은 순서 ${qu.length-s.turnIdx-1}` : '이번 차례의 발언이 모두 끝났습니다',
      roundPills:[1,2,3].map(r=>({ label:['','진언','논박','결언'][r], bg: r===s.round?'#D4AF37':'transparent', fg: r===s.round?'#1A1A1A':'#f3e2b3' })),
      seats, seatsLeft:seats.slice(0,5), seatsRight:seats.slice(5), logView, logRef:this.logRef,
      debateCols: s.narrow?'minmax(0,1fr)':'180px minmax(0,1fr) 180px', sideDisplay: s.narrow?'none':'flex', chipDisplay: s.narrow?'flex':'none',
      logList, edict, showDetail:s.showDetail, toggleDetail:()=>this.setState({showDetail:!s.showDetail}), detailBtn: s.showDetail?'자세한 판정 근거 닫기':'자세한 판정 근거 보기',
      thinkingOn: !!s.thinking, thinkKing: !!(s.thinking && s.thinking.kind==='king'), thinkLabel: thinkOrg ? `${thinkOrg.title}${this.josa(thinkOrg.title,'이','가')} 아뢸 말을 가다듬고 있습니다` : '연산군이 좌중을 둘러봅니다', thinkHanja: thinkOrg ? thinkOrg.hanja : '王',
      autoPauseLabel: s.autoPaused ? '자동 진행 계속' : '잠시 멈춤', toggleAutoPause:()=>this.setState({autoPaused:!s.autoPaused}),
      actAuto: busy || (!!cur && cur.kind==='auto'), nextName: s.thinking ? (thinkOrg?thinkOrg.title:'연산군') : (typingE ? (typingE.kind==='king'?'연산군':this.org(typingE.org).title) : (cur && cur.kind==='auto' ? (cur.entries[0].kind==='king'?'연산군':curOrg.title) : '')),
      autoStatus: typingE ? '아뢰는 중' : (s.thinking ? '발언 준비 중' : '다음 순서'),
      actP1: !isRemote && !busy && !!cur && cur.kind==='p1', actP2: !isRemote && !busy && !!cur && cur.kind==='p2act', actP2a: !isRemote && !busy && !!cur && (cur.kind==='p2a' || cur.kind==='p2b'), actRoundEnd: !cur && !busy,
      p2aTitle: cur && cur.kind==='p2b' ? `${(this.org(cur.by)||{}).name}의 재반론에 다시 답하기` : `${(this.org(cur&&cur.by)||{}).name}의 논박에 답하기`,
      p2aVal: cur && cur.kind==='p2b' ? (d.rr||'') : (d.resp||''), onP2a:e=>this.updDraft(ti, cur && cur.kind==='p2b' ? {rr:e.target.value} : {resp:e.target.value}),
      submitP2a:()=>this.submitResp(cur && cur.kind), p2aSkip: !!cur && cur.kind==='p2b', skipP2a:()=>{ this.updDraft(ti,{rr:''}); setTimeout(()=>this.submitResp('p2b'),0); },
      polishP2a:()=>{ const k=cur && cur.kind==='p2b'?'rr':'resp'; this.updDraft(ti,{[k]:this.joseon(d[k]||'')}); },
      polishAct:()=>this.updDraft(ti,{text:this.joseon(d.text||'')}),
      actTeamName: cur && cur.team!==undefined ? (isGroup ? `${T[cur.team].name} · ${curOrg.title}` : curOrg.title) : '', actOrgTitle: curOrg.title,
      actHint: s.round===1 ? '준비한 주장문을 불러와 다듬은 뒤 제출하세요.' : '한두 문장으로 최종 변론을 마무리하세요.',
      draftVal: d[dKey]||'', onDraft:e=>this.updDraft(ti,{[dKey]:e.target.value}),
      loadLabel: s.round===1?'준비한 주장문 불러오기':'최종 변론 예시 불러오기',
      onLoadDraft:()=>{ const t=T[ti]; this.updDraft(ti,{[dKey]: s.round===1 ? (t.speech||this.makeSpeech(t)) : curOrg.closing}); },
      submitP1:()=>this.submitP1(), p1Disabled: !(d[dKey]||'').trim(),
      attackText: (cur && cur.attack) || '', respVal:d.resp||'', onResp:e=>this.updDraft(ti,{resp:e.target.value}),
      typeOpts:['반박','옹호'].map(x=>({ label:x, onClick:()=>this.updDraft(ti,{type:x}), bg: d.type===x?'#8B0000':'#fbf4e2', fg: d.type===x?'#F5F2EB':'#8B0000' })),
      targetOpts:C.ORGS.filter(o=>o.id!==curOrg.id).map(o=>({ name:o.name, onClick:()=>this.updDraft(ti,{target:o.id}), bg: d.target===o.id?'#2E6B5E':'#fbf4e2', fg: d.target===o.id?'#F5F2EB':'#1A1A1A', bd: d.target===o.id?'#2E6B5E':'#8a6a3a' })),
      actTextVal:d.text||'', onActText:e=>this.updDraft(ti,{text:e.target.value}),
      actPlaceholder: d.type==='옹호' ? '예: 이 기구는 ○○ 기능을 맡아 나라에 꼭 필요하다' : '예: 이 기구는 ○○가 대신할 수 있다. 왜냐하면 …',
      submitP2:()=>this.submitP2(), p2Disabled: !d.target,
      roundEndMsg: s.round<3 ? `${roundNames[s.round]}이 끝났다. 다음 차례로 넘어가라.` : '세 차례의 토론이 모두 끝났다. 연산군의 판정을 들을 차례다.',
      nextRoundLabel: s.round<3 ? `${['','','둘째 논박','셋째 결언'][s.round+1]} 시작` : '연산군의 판정 듣기', nextRound:()=>this.nextRound(),
      ab:{name:abNames, hanja:AB[0].o.hanja}, abList:AB.map(r=>({name:r.o.name, hanja:r.o.hanja})), abCount:AB.length, vReason, vSummary, vOverlap, vImpact, scaleRows, scoreDetail, showScale:s.showScale,
      scaleBtn: s.showScale?'권점부 닫기':'권점부 보기', toggleScale:()=>this.setState(st=>({showScale:!st.showScale})), goResult:()=>this.go(6),
      teamResults, rBanner: win?'살아남고 히든 미션까지 이루었습니다':(surv?'살아남았으나 히든 미션을 이루지 못했습니다':'우리 기구가 혁파되었습니다'), rWord: grade, rImgFilter: win?'none':'grayscale(1) brightness(.75)', rAccent: win?'#D4AF37':'#d8d4cc', rBg: win?'radial-gradient(ellipse at 50% 30%,rgba(190,40,20,.55),transparent 70%),linear-gradient(#4a0c08,#1a0806)':'radial-gradient(ellipse at 50% 30%,rgba(120,120,120,.35),transparent 70%),linear-gradient(#2a2826,#0e0d0c)',
      rLine: ro.title+' · 히든 미션 「'+this.missionText(rt.mission)+'」 '+(mOk?'달성':'미달성')+' · 혁파된 기구: '+abNames, gradeRule: '승리 = 우리 기구 생존 + 히든 미션 달성 · 둘 중 하나라도 이루지 못하면 패배',
      rScore:rsc.keep, rGood:fb.good, rTips:fb.bad, rMis:rsc.mis.map(m=>({text:`‘${m.kw}’은(는) ${m.owner}의 고유 기능·직함이다. ${ro.name}의 기능으로 주장하면 혼동이 된다.`})), hasMis:rsc.mis.length>0,
      rInterp, hasInterp:rInterp.length>0, rUsedSuggest:rt.sugg, ro, rConcepts,
      reflection:s.reflection, onReflection:e=>this.setState({reflection:e.target.value}),
      retry:()=>{ this.gid++; clearTimeout(this.tm); this.tm=null; const teams=T.map(t=>({...this.newTeam(t.name), org:t.org, cid:t.cid}));
        this.setState(this.fresh({ narrow:s.narrow, mode:s.mode, teams, screen:3, maxStep:3, timerOn:true, timeLeft:this.prepSecs() })); window.scrollTo(0,0); },
      otherGame:()=>{ this.stopHost(); this.gid++; clearTimeout(this.tm); this.tm=null; this.setState(this.fresh({ narrow:s.narrow })); window.scrollTo(0,0); },
      previewOpen:s.preview, closePreview:()=>this.setState({preview:false}), stop:e=>e.stopPropagation(),
      previewTabs:[['org','정치기구 10'],['concept','개념 사전 11']].map(([k,label])=>({ label, onClick:()=>this.setState({previewTab:k}), ...tabBtn(s.previewTab===k) })),
      previewOrgTab:s.previewTab==='org', previewConceptTab:s.previewTab==='concept',
      modalOpen:!!s.modalOrg, closeOrg:()=>this.setState({modalOrg:null}), mo:this.org(s.modalOrg)||C.ORGS[0], moPortrait:window.__res('off-'+(this.org(s.modalOrg)||C.ORGS[0]).id,`art/off-${(this.org(s.modalOrg)||C.ORGS[0]).id}.jpg`),
      moInfo:(()=>{ const mo=this.org(s.modalOrg)||C.ORGS[0]; return [...info(mo).slice(0,4), {label:'오늘날로 치면', text:`${mo.modern.like} — ${mo.modern.same}`}]; })(),
      goalQuiz, goalScore:`${s.quiz[3]===QS[3].ans?1:0} / 1`, essays
    };
  }
}
