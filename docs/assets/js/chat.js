/* Chat guidata Punta Linosa: domande pronte, risposte dal sito, passaggio a WhatsApp.
   Nessuna richiesta esterna finche' l'utente non clicca "Scrivici su WhatsApp". */
(function () {
  var dati = window.PL_CHAT;
  var apri = document.getElementById('chat-apri');
  var pannello = document.getElementById('chat-pannello');
  if (!dati || !apri || !pannello) return;

  var lista = pannello.querySelector('.chat-messaggi');
  var scelte = pannello.querySelector('.chat-scelte');
  var chiudi = pannello.querySelector('.chat-chiudi');
  var modulo = pannello.querySelector('.chat-whatsapp');
  var campo = modulo.querySelector('textarea');
  var nota = pannello.querySelector('.chat-nota');
  var ultimaDomanda = '';

  function bolla(testo, chi, link) {
    var li = document.createElement('li');
    li.className = 'chat-bolla ' + chi;
    var p = document.createElement('p');
    p.textContent = testo;
    li.appendChild(p);
    if (link) {
      var a = document.createElement('a');
      a.href = link.href;
      a.textContent = link.testo + ' →';
      li.appendChild(a);
    }
    lista.appendChild(li);
    lista.scrollTop = lista.scrollHeight;
  }

  dati.domande.forEach(function (d) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = d.etichetta;
    b.addEventListener('click', function () {
      ultimaDomanda = d.etichetta;
      bolla(d.etichetta, 'utente');
      bolla(d.risposta, 'azienda', d.link);
    });
    scelte.appendChild(b);
  });

  function apriChat() {
    pannello.hidden = false;
    apri.setAttribute('aria-expanded', 'true');
    if (!lista.children.length) bolla('Ciao! Sono l\u2019assistente di Punta Linosa. Scegli una domanda qui sotto, oppure scrivici su WhatsApp.', 'azienda');
    var primo = scelte.querySelector('button');
    if (primo) primo.focus();
  }
  function chiudiChat() {
    pannello.hidden = true;
    apri.setAttribute('aria-expanded', 'false');
    apri.focus();
  }

  apri.addEventListener('click', function () { pannello.hidden ? apriChat() : chiudiChat(); });
  chiudi.addEventListener('click', chiudiChat);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !pannello.hidden) chiudiChat();
  });

  modulo.addEventListener('submit', function (e) {
    e.preventDefault();
    var testo = campo.value.trim() || (ultimaDomanda ? 'Buongiorno, vorrei informazioni: ' + ultimaDomanda : 'Buongiorno, vorrei informazioni sui vostri prodotti.');
    if (!dati.whatsapp) {
      nota.hidden = false;
      nota.focus();
      return;
    }
    var url = 'https://wa.me/' + dati.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(testo + '\n(dal sito, pagina: ' + document.title + ')');
    window.open(url, '_blank', 'noopener');
  });
})();
