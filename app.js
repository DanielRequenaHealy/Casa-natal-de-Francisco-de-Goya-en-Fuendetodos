(function () {
  'use strict';
  var points = window.FICHAS || [];
  var language='es';
  var englishTitles=[
    'Birthplace of Francisco de Goya y Lucientes','West façade on Calle Alfóndiga','Entrance hall and cool store',
    'Stable','Kitchen','Room beside the kitchen','Staircase 1: access to the first floor','East room','Main room',
    'Southwest bedchamber','Southeast bedchamber','Staircase 2: access to the attic','Attic',
    'Rear east façade on Paseo de Vista Alegre','Roof'
  ];
  var english={
    'Ámbitos':'Areas','Exterior':'Exterior','Interior':'Interior','Planta baja':'Ground floor','Planta primera':'First floor','Falsa':'Attic',
    'habitación donde presuntamente nació Francisco de Goya y Lucientes':'room where Francisco de Goya y Lucientes is believed to have been born',
    'carretera autonómica A-2101':'regional road A-2101',
    'Nota al pie ':'Footnote ','Notas al pie':'Footnotes','Ampliar imagen':'Enlarge image','Ampliar ':'Enlarge ',
    'Cargando ficha documental…':'Loading exhibit notes…','No se ha podido cargar la ficha documental.':'Could not load the exhibit notes.',
    'Planos y vistas':'Plans and drawings','Planta axonométrica':'Axonometric drawing','Dibujo de planta':'Floor plan',
    'Vista axonométrica de la fachada':'Axonometric view of the façade','Alzado en blanco y negro':'Black-and-white elevation',
    'Alzado en color':'Colour elevation','Alzado de 1982':'1982 elevation',
    'Vista axonométrica del tejado':'Axonometric view of the roof','Dibujo de la falsa y el tejado':'Drawing of the attic and roof',
    'Imagen pendiente':'Image pending','Plano de ubicación de la cámara ':'Camera location plan ',
    'Este navegador no admite la visualización WebGL.':'This browser does not support WebGL.',
    'Añade una ruta de imagen en datos/fichas.js.':'No panorama has been configured.',
    'Este dispositivo no pudo procesar la imagen original. Para esta vista hará falta una versión de menor tamaño.':'This device could not process the original panorama. A smaller version is needed.'
  };
  var frenchTitles=[
    'Maison natale de Francisco de Goya y Lucientes','Façade ouest sur la calle Alfóndiga','Vestibule et garde-manger frais',
    'Écurie','Cuisine','Pièce attenante à la cuisine','Escalier 1 : accès au premier étage','Pièce est','Salle principale',
    'Alcôve sud-ouest','Alcôve sud-est','Escalier 2 : accès aux combles','Combles',
    'Façade arrière est sur le paseo de Vista Alegre','Toiture'
  ];
  var french={
    'Ámbitos':'Espaces','Exterior':'Extérieur','Interior':'Intérieur','Planta baja':'Rez-de-chaussée','Planta primera':'Premier étage','Falsa':'Combles',
    'habitación donde presuntamente nació Francisco de Goya y Lucientes':'pièce où Francisco de Goya y Lucientes serait né',
    'carretera autonómica A-2101':'route régionale A-2101',
    'Nota al pie ':'Note de bas de page ','Notas al pie':'Notes de bas de page','Ampliar imagen':'Agrandir l’image','Ampliar ':'Agrandir : ',
    'Cargando ficha documental…':'Chargement de la fiche documentaire…','No se ha podido cargar la ficha documental.':'Impossible de charger la fiche documentaire.',
    'Planos y vistas':'Plans et vues','Planta axonométrica':'Vue axonométrique','Dibujo de planta':'Plan',
    'Vista axonométrica de la fachada':'Vue axonométrique de la façade','Alzado en blanco y negro':'Élévation en noir et blanc',
    'Alzado en color':'Élévation en couleur','Alzado de 1982':'Élévation de 1982',
    'Vista axonométrica del tejado':'Vue axonométrique du toit','Dibujo de la falsa y el tejado':'Plan des combles et du toit',
    'Imagen pendiente':'Image à venir','Plano de ubicación de la cámara ':'Plan de position de la caméra ',
    'Este navegador no admite la visualización WebGL.':'Ce navigateur ne prend pas en charge WebGL.',
    'Añade una ruta de imagen en datos/fichas.js.':'Aucun panorama n’est configuré.',
    'Este dispositivo no pudo procesar la imagen original. Para esta vista hará falta una versión de menor tamaño.':'Cet appareil n’a pas pu traiter le panorama original. Une version plus petite est nécessaire.'
  };
  function translate(text) { return ({en:english,fr:french}[language]?.[text]??text); }
  function pointTitle(point) { return ({en:englishTitles,fr:frenchTitles}[language]?.[point.numero]??point.titulo); }
  function translatedMarkdown(point) { return {en:point.markdownEn,fr:point.markdownFr}[language]; }
  function localized(es,en,fr) { return language==='fr'?fr:language==='en'?en:es; }
  var canvas = document.getElementById('panorama');
  var missing = document.getElementById('missing');
  var loading = document.getElementById('loading');
  var loadingDetail = document.getElementById('loading-detail');
  var cameraPlan = document.getElementById('camera-plan');
  var cameraPlanImage = document.getElementById('camera-plan-image');
  var mapCone;
  var axonometricCone;
  var mapHeading;
  var mapProjection;
  var plansVisible=true;
  var mapMarkers={
    2:[41,71],3:[69.9,74],4:[42,30],5:[67.8,35.9],
    6:[19.1,82.8],7:[47.3,22.2],8:[40.1,64.5],9:[62,78.8],10:[58.7,53.1],
    11:[18.3,73.8],12:[42.2,66.3]
  };
  var mapHeadings={2:3,3:0,4:275,5:22,6:39,7:90,8:86,9:90,10:90,11:74,12:129};
  var axonometricMarkers={
    2:[31.6,64],3:[40,48],4:[60.5,76.4],5:[67.5,62],
    6:[15.5,68.3],7:[70.3,72.7],8:[35.5,61],9:[33.6,45.8],10:[52,54.2],
    11:[30.5,60.5],12:[45.5,48.4]
  };
  var mapFloors=[
    {rooms:[2,3,4,5],arrival:2,label:'Planta baja',top:67.4,height:25,elevation:'baja',projection:[2,0.65,0.8,-1.2]},
    {rooms:[6,7,8,9,10],arrival:8,label:'Planta primera',top:38.4,height:29,elevation:'primera',projection:[1.6,0.55,0.8,-1.25]},
    {rooms:[11,12],arrival:12,label:'Falsa',top:20.5,height:17.9,elevation:'segunda',projection:[0.6464,0.4113,0.3919,-0.9645]}
  ];
  var gl = canvas.getContext('webgl', { antialias: false });
  var state = { yaw: 0, pitch: 0, fov: 75, index: 0, texture: null, dragging: false, x: 0, y: 0, request: 0 };
  var program, position, uv, aspect, yaw, pitch, fov, texture;
  if (gl) {
    var vertex = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
    var fragment = 'precision mediump float;varying vec2 v;uniform sampler2D tex;uniform float aspect,yaw,pitch,fov;const float PI=3.141592653589793;void main(){float t=tan(fov*.5);vec3 r=normalize(vec3((v.x*2.-1.)*t*aspect,(v.y*2.-1.)*t,-1.));float cp=cos(pitch),sp=sin(pitch);r=vec3(r.x,r.y*cp-r.z*sp,r.y*sp+r.z*cp);float cy=cos(yaw),sy=sin(yaw);r=vec3(r.x*cy-r.z*sy,r.y,r.x*sy+r.z*cy);vec2 p=vec2(fract(.5+atan(r.x,-r.z)/(2.*PI)),1.-acos(clamp(r.y,-1.,1.))/PI);gl_FragColor=texture2D(tex,p);}';
    function shader(type, code) { var s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; }
    try {
      program = gl.createProgram(); gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex)); gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment)); gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program); position = gl.getAttribLocation(program, 'a'); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
      uv = gl.getUniformLocation(program,'tex'); aspect=gl.getUniformLocation(program,'aspect'); yaw=gl.getUniformLocation(program,'yaw'); pitch=gl.getUniformLocation(program,'pitch'); fov=gl.getUniformLocation(program,'fov'); gl.uniform1i(uv,0);
    } catch (e) { gl = null; }
  }
  function draw() {
    updateMapHeading();
    if (!gl || !state.texture) return;
    var width = Math.max(1,Math.round(canvas.clientWidth*devicePixelRatio)); var height = Math.max(1,Math.round(canvas.clientHeight*devicePixelRatio));
    if (canvas.width !== width || canvas.height !== height) { canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height); }
    gl.uniform1f(aspect,width/height); gl.uniform1f(yaw,state.yaw); gl.uniform1f(pitch,state.pitch); gl.uniform1f(fov,state.fov*Math.PI/180); gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,state.texture);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }
  function storyLink(label, target) {
    var link=document.createElement('a');
    link.href='#'+target;
    link.textContent=label;
    link.addEventListener('click',function (event) {
      var item=document.getElementById(target);
      if (!item) return;
      event.preventDefault();
      item.focus();
      item.scrollIntoView({block:'nearest'});
    });
    return link;
  }
  function rich(node, content, notePrefix, figures) {
    var chunks=String(content||'').split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\[\]\n]+\])/g);
    chunks.forEach(function (chunk) {
      if (!chunk) return;
      var note=/^\[\^(\d+)\]$/.exec(chunk);
      if (notePrefix&&note) {
        var sup=document.createElement('sup');
        var link=storyLink(note[1],notePrefix+note[1]);
        link.setAttribute('aria-label',translate('Nota al pie ')+note[1]);
        sup.appendChild(link);
        node.appendChild(sup);
        return;
      }
      var pointReference=/^\[(?:ver ámbito|see area|voir espace) (\d{1,2})\]$/i.exec(chunk);
      var pointIndex=pointReference?points.findIndex(function (point) {
        return point.numero===Number(pointReference[1]);
      }): -1;
      if (pointIndex>=0) {
        var pointLink=document.createElement('a');
        pointLink.href='#p'+String(points[pointIndex].numero).padStart(2,'0');
        pointLink.textContent=chunk;
        pointLink.className='inline-ref';
        pointLink.addEventListener('click',function (event) {
          if (event.ctrlKey||event.metaKey||event.shiftKey||event.altKey) return;
          event.preventDefault();
          select(pointIndex);
        });
        node.appendChild(pointLink);
        return;
      }
      var target=figures&&figures.get(chunk.toUpperCase());
      if (target) {
        var reference=storyLink(/^\[[a-z]\]$/.test(chunk)?chunk.toUpperCase():chunk,target);
        reference.className='inline-ref';
        node.appendChild(reference);
        return;
      }
      var tag = /^\*\*.*\*\*$/.test(chunk) ? 'strong' : /^\*.*\*$/.test(chunk) ? 'em' : /^\[(?:[a-zA-Z]|\d+)\]$/.test(chunk) ? 'span' : '';
      if (!tag) { node.appendChild(document.createTextNode(chunk)); return; }
      var piece=document.createElement(tag);if(tag==='span')piece.className='inline-ref';piece.textContent=tag==='span'?chunk.toUpperCase():chunk.slice(tag==='strong'?2:1,tag==='strong'?-2:-1);node.appendChild(piece);
    });
  }
  var photoDialog=document.getElementById('photo-dialog');
  var enlargedPhoto=document.getElementById('enlarged-photo');
  var photoCaption=document.getElementById('enlarged-caption');
  var photoPosition=document.getElementById('photo-position');
  var photoPrevious=document.getElementById('photo-previous');
  var photoNext=document.getElementById('photo-next');
  var photoItems=[];
  var photoIndex=0;
  var photoOpener;

  function showPhoto(index) {
    if (index<0||index>=photoItems.length) return;
    photoIndex=index;
    var item=photoItems[index];
    var figure=item.closest('figure');
    var caption=figure.querySelector('figcaption');
    var reference=figure.querySelector('.figure-ref');
    var thumbnail=item.querySelector('img');
    enlargedPhoto.src=thumbnail.dataset.fullSrc||thumbnail.src;
    photoDialog.classList.toggle('photo-dialog-wide',Boolean(thumbnail.dataset.fullSrc));
    enlargedPhoto.alt=caption?.textContent||item.querySelector('img').alt;
    photoCaption.replaceChildren();
    if (reference) photoCaption.append(reference.textContent+' ');
    if (caption) photoCaption.append(...Array.from(caption.cloneNode(true).childNodes));
    photoPosition.textContent=(index+1)+' / '+photoItems.length;
    photoPrevious.setAttribute('aria-disabled',String(index===0));
    photoNext.setAttribute('aria-disabled',String(index===photoItems.length-1));
  }
  function photoButton(photo, reference) {
    var button=document.createElement('button');
    button.type='button';
    button.className='enlarge-photo';
    button.setAttribute('aria-label',translate('Ampliar imagen')+(reference?' ['+reference+']':''));
    button.appendChild(photo);
    button.addEventListener('click',function () {
      photoItems=Array.from(document.querySelectorAll('#story-body .enlarge-photo'));
      photoOpener=button;
      showPhoto(photoItems.indexOf(button));
      photoDialog.showModal();
    });
    return button;
  }
  photoPrevious.addEventListener('click',function () { showPhoto(photoIndex-1); });
  photoNext.addEventListener('click',function () { showPhoto(photoIndex+1); });
  photoDialog.addEventListener('keydown',function (event) {
    if (event.key!=='ArrowLeft'&&event.key!=='ArrowRight') return;
    event.preventDefault();
    showPhoto(photoIndex+(event.key==='ArrowLeft'?-1:1));
  });
  photoDialog.addEventListener('close',function () {
    enlargedPhoto.removeAttribute('src');
    photoOpener?.focus({preventScroll:true});
  });
  function renderContent(point, keepReadingPosition) {
    var body=document.getElementById('story-body');
    var keepPosition=keepReadingPosition&&point.markdown&&body.firstElementChild?.classList.contains('markdown-story');
    if (!keepPosition) body.replaceChildren();
    var storyTitle=document.getElementById('story-title');
    var contentLanguage=translatedMarkdown(point)?language:'es';
    body.lang=storyTitle.lang=contentLanguage;
    if (!keepPosition) storyTitle.textContent=contentLanguage===language?pointTitle(point):point.titulo;
    var languageNote=document.getElementById('story-language-note');
    languageNote.lang=language;
    languageNote.textContent=localized('', 'These exhibit notes are currently available in Spanish.', 'Cette fiche est actuellement disponible en espagnol.');
    languageNote.hidden=contentLanguage===language;
    document.getElementById('point-number').textContent=String(point.numero).padStart(2,'0');
    document.getElementById('counter').textContent=String(point.numero).padStart(2,'0')+' / '+String(points.length-1).padStart(2,'0');
    document.getElementById('example-note').hidden=point.numero===9||Boolean(point.markdown);
    if (point.markdown) {
      loadMarkdown(point, body, storyTitle, keepPosition);
      if (!keepPosition) document.querySelector('.story').scrollTop=0;
      return;
    }
    (point.bloques||[]).forEach(function (block) {
      if (block.tipo==='texto'||block.tipo==='subtitulo') { var el=document.createElement(block.tipo==='texto'?'p':'h3');rich(el,block.texto);body.appendChild(el); }
      else if(block.tipo==='imagen') {
        var fig=document.createElement('figure');if(block.referencia){var ref=document.createElement('span');ref.className='figure-ref';ref.textContent='['+String(block.referencia).toUpperCase()+']';fig.appendChild(ref);}
        if(block.codigo){var code=document.createElement('div');code.className='file-ref';code.textContent='['+block.codigo+']';fig.appendChild(code);}
        var visual=document.createElement('div');visual.className='photo';visual.textContent=translate('Imagen pendiente')+' · '+(block.codigo||'');
        if(block.url){var img=new Image();img.alt=block.pie||'Documento gráfico';img.loading='lazy';img.onload=function(){visual.replaceChildren(photoButton(img,block.referencia));};img.src=block.url;}
        fig.appendChild(visual);if(block.pie){var caption=document.createElement('figcaption');rich(caption,block.pie);fig.appendChild(caption);}body.appendChild(fig);
      }
    });
    document.querySelector('.story').scrollTop=0;
  }
  function readingPosition(body) {
    var story=body.closest('.story');
    var scrollPanel=getComputedStyle(story).overflowY==='auto';
    var viewportTop=scrollPanel?story.getBoundingClientRect().top:0;
    var blocks=Array.from(body.querySelectorAll('.markdown-story :is(p,h3,blockquote,img,figcaption,li):not([hidden])'));
    var index=-1;
    var offset=0;
    var fraction=0;
    blocks.forEach(function (block,i) {
      var rect=block.getBoundingClientRect();
      if (!rect.height||rect.top>viewportTop) return;
      index=i;
      var distance=viewportTop-rect.top;
      fraction=Math.min(1,distance/rect.height);
      offset=distance-fraction*rect.height;
    });
    if (index<0) return;
    return function () {
      var block=body.querySelectorAll('.markdown-story :is(p,h3,blockquote,img,figcaption,li):not([hidden])')[index];
      if (!block) return;
      var rect=block.getBoundingClientRect();
      var delta=rect.top+(fraction*rect.height)+offset-viewportTop;
      if (scrollPanel) story.scrollTop+=delta;
      else window.scrollBy(0,delta);
    };
  }
  async function loadMarkdown(point, body, title, keepPosition) {
    body.querySelector('.story-load-status')?.remove();
    var status=document.createElement('p');
    status.className='story-load-status';
    status.hidden=Boolean(keepPosition);
    status.textContent=translate('Cargando ficha documental…');
    body.appendChild(status);
    try {
      var response=await fetch(translatedMarkdown(point)||point.markdown);
      if (!response.ok) throw Error(response.status);
      var markdown=await response.text();
      if (status.parentNode!==body) return;
      var restorePosition=keepPosition&&readingPosition(body);
      var paragraphs=markdown.replace(/\r\n/g,'\n').trimEnd().split(/\n[ \t]*\n/);
      var headingText=paragraphs[0].startsWith('# ')?paragraphs.shift().slice(2):'';
      var content=document.createElement('article');
      content.className='markdown-story';
      var notes=document.createElement('ol');
      notes.className='story-footnotes';
      notes.setAttribute('aria-label',translate('Notas al pie'));
      var notePrefix='ficha-'+point.numero+'-nota-';
      var figures=new Map();
      var images=paragraphs.map(function (paragraph) {
        var image=/^!\[([^\]]+)\]\((\.\.\/\.\.\/fotos\/[\w.-]+)?\)((?:\n!\[\1\]\(\.\.\/\.\.\/fotos\/[\w.-]+\))*)(?:\n([\s\S]+))?$/.exec(paragraph);
        if (image) figures.set('['+image[1].toUpperCase()+']','ficha-'+point.numero+'-figura-'+figures.size);
        return image;
      });
      if (headingText) {
        title.replaceChildren();
        rich(title,headingText,notePrefix,figures);
      }
      var textContainer=content;
      var planGrid;
      paragraphs.forEach(function (paragraph,index) {
        if (/^<!-- [\s\S]+ -->$/.test(paragraph)) return;
        var image=images[index];
        if (image) {
          textContainer=content;
          var planName=point.planosDocumentales?.[image[1]];
          if (planName&&!planGrid) {
            var planSection=document.createElement('section');
            planSection.className='document-plans';
            var planTitle=document.createElement('h3');
            planTitle.textContent=translate('Planos y vistas');
            planGrid=document.createElement('div');
            planGrid.className='document-plan-grid';
            planSection.append(planTitle,planGrid);
            content.appendChild(planSection);
          }
          var figure=document.createElement('figure');
          figure.id=figures.get('['+image[1].toUpperCase()+']');
          figure.tabIndex=-1;
          var label=document.createElement('span');
          label.className='figure-ref';
          label.textContent='['+(/^[a-z]$/.test(image[1])?image[1].toUpperCase():image[1])+']';
          if (planName) {
            label.hidden=!paragraphs.some(function (text,i) {
              return !images[i]&&text.includes(label.textContent);
            });
            var planLabel=document.createElement('div');
            planLabel.className='document-plan-name';
            planLabel.textContent=translate(planName);
            figure.appendChild(planLabel);
          }
          figure.appendChild(label);
          var paths=[image[2]];
          for (var additional of image[3].matchAll(/\]\(([^)]+)\)/g)) paths.push(additional[1]);
          paths.forEach(function (path) {
            var photo=document.createElement(path?'img':'div');
            if (path) {
              photo.src=new URL(path,response.url).href;
              photo.alt=image[4]?'':image[1];
              photo.loading=paths.length>1?'eager':'lazy';
            } else {
              photo.className='photo';
              photo.textContent=translate('Imagen pendiente');
            }
            if (path) {
              var button=photoButton(photo,image[1]);
              if (planName) button.setAttribute('aria-label',translate('Ampliar ')+translate(planName).toLowerCase());
              figure.appendChild(button);
            } else {
              figure.appendChild(photo);
            }
          });
          var caption=document.createElement('figcaption');
          rich(caption,image[4]);
          caption.hidden=Boolean(planName);
          figure.appendChild(caption);
          if (point.figuraConTexto===image[1]) {
            textContainer=document.createElement('section');
            textContainer.className='figure-document';
            figure.appendChild(textContainer);
          }
          (planName?planGrid:content).appendChild(figure);
          return;
        }
        var definition=/^\[\^(\d+)\]:\s+([\s\S]+)$/.exec(paragraph);
        if (definition) {
          var item=document.createElement('li');
          item.id=notePrefix+definition[1];
          item.value=Number(definition[1]);
          item.tabIndex=-1;
          rich(item,definition[2]);
          notes.appendChild(item);
          return;
        }
        var heading=paragraph.startsWith('## ');
        var quote=paragraph.startsWith('> ');
        var indent=paragraph.startsWith('\t');
        var author=paragraph.startsWith('<!-- autoría -->\n');
        var element=document.createElement(heading?'h3':quote?'blockquote':'p');
        if (author) element.className='story-author';
        var text=author?paragraph.slice('<!-- autoría -->\n'.length):
          heading?paragraph.slice(3):quote?paragraph.slice(2):indent?paragraph.slice(1):paragraph;
        rich(element,quote?text.replace(/\n> /g,'\n'):text.replace(/\n/g,' '),notePrefix,figures);
        textContainer.appendChild(element);
      });
      if (notes.childElementCount) content.appendChild(notes);
      body.replaceChildren(content);
      if (restorePosition) restorePosition();
    } catch (error) {
      status.textContent=translate('No se ha podido cargar la ficha documental.');
      status.hidden=false;
    }
  }
  async function imageDimensions(blob) {
    // Leer la cabecera evita decodificar la imagen antes de solicitar el tamaño adecuado.
    var bytes=new DataView(await blob.slice(0,Math.min(blob.size,1024*1024)).arrayBuffer());
    if(bytes.byteLength>=24&&bytes.getUint32(0)===0x89504e47&&bytes.getUint32(4)===0x0d0a1a0a)
      return {width:bytes.getUint32(16),height:bytes.getUint32(20)};
    if(bytes.byteLength>=4&&bytes.getUint16(0)===0xffd8){
      var pos=2;
      while(pos+9<bytes.byteLength){
        if(bytes.getUint8(pos)!==0xff){pos++;continue;}
        var marker=bytes.getUint8(pos+1);pos+=2;
        if(marker===0xff||marker===0x00)continue;
        if(marker===0xd9||marker===0xda)break;
        if(marker===0x01||(marker>=0xd0&&marker<=0xd7))continue;
        if(pos+2>bytes.byteLength)break;
        var length=bytes.getUint16(pos);if(length<2||pos+length>bytes.byteLength)break;
        if((marker>=0xc0&&marker<=0xc3)||(marker>=0xc5&&marker<=0xc7)||(marker>=0xc9&&marker<=0xcb)||(marker>=0xcd&&marker<=0xcf))
          return {width:bytes.getUint16(pos+5),height:bytes.getUint16(pos+3)};
        pos+=length;
      }
    }
    return null;
  }
  function panoramaTextureLimit() {
    var compactScreen=Math.min(window.screen.width,window.screen.height)<768;
    var touchScreen=window.matchMedia('(pointer: coarse)').matches||
      (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    var preferredLimit=touchScreen?(compactScreen?4096:8192):16384;
    return Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),preferredLimit);
  }
  async function loadPanorama(point) {
    if(state.abort)state.abort.abort();state.abort=new AbortController();
    state.request+=1;var current=state.request;state.yaw=0;state.pitch=0;state.fov=75;
    updateMapHeading();
    if(state.texture&&gl){gl.deleteTexture(state.texture);state.texture=null;}
    missing.hidden=true;loading.hidden=false;loadingDetail.hidden=true;
    document.getElementById('missing-name').textContent=pointTitle(point);
    function fail(message){if(current!==state.request)return;state.panoramaError=message;loading.hidden=true;missing.hidden=false;document.getElementById('missing-help').textContent=translate(message);}
    if(!gl){fail('Este navegador no admite la visualización WebGL.');return;}
    if(!point.panorama){fail('Añade una ruta de imagen en datos/fichas.js.');return;}
    var limit=panoramaTextureLimit();
    var signal=state.abort.signal;
    var preview=point.panorama.replace(/^panoramas\/(?=\d{2}\.jpg$)/,'panoramas/2048/');
    var standard=preview.replace('panoramas/2048/','panoramas/4096/');
    var fullSize=limit<=4096?standard:limit<=8192?
      standard.replace('panoramas/4096/','panoramas/8192/'):point.panorama;
    var sources=Array.from(new Set([preview,fullSize,standard]));
    for (var source of sources) {
      if (state.texture) loadingDetail.hidden=false;
      try {
        await showPanoramaTexture(source,limit,signal,current);
        if (signal.aborted) return;
        if (source===fullSize) break;
      } catch (error) {
        if (signal.aborted) return;
      }
    }
    if(current===state.request) loadingDetail.hidden=true;
    // Las panorámicas sin copia optimizada conservan la carga desde el original.
    if(current===state.request&&!state.texture&&!sources.includes(point.panorama)) {
      try { await showPanoramaTexture(point.panorama,limit,signal,current); }
      catch (error) { if (signal.aborted) return; }
    }
    if (!state.texture) fail('Este dispositivo no pudo procesar la imagen original. Para esta vista hará falta una versión de menor tamaño.');
  }
  async function showPanoramaTexture(source,limit,signal,current) {
    var bitmap=null,tex=null;
    try{
      var response=await fetch(source,{signal:signal});if(!response.ok)throw new Error('Archivo no encontrado');
      var blob=await response.blob();if(current!==state.request)return;
      var size=await imageDimensions(blob);
      if(!Number.isFinite(limit)||limit<1)throw new Error('Límite de textura desconocido');
      if(!window.createImageBitmap)throw new Error('Este navegador no permite adaptar imágenes grandes');
      var options={imageOrientation:'flipY'};
      if(size&&size.width&&size.height){var factor=Math.min(1,limit/size.width,limit/size.height);
        if(factor<1){options.resizeWidth=Math.max(1,Math.floor(size.width*factor));options.resizeHeight=Math.max(1,Math.floor(size.height*factor));options.resizeQuality='high';}
      }
      bitmap=await createImageBitmap(blob,options);
      if(current!==state.request)return;
      if(bitmap.width>limit||bitmap.height>limit)throw new Error('La reducción de imagen no está disponible en este navegador');
      tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
      // ImageBitmap aplica el volteo al decodificar; no se repite durante la subida a WebGL.
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
      if(gl.getError()!==gl.NO_ERROR)throw new Error('No hay memoria de vídeo suficiente');
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      if(state.texture)gl.deleteTexture(state.texture);
      state.texture=tex;tex=null;loading.hidden=true;missing.hidden=true;draw();
    }finally{if(bitmap)bitmap.close();if(tex)gl.deleteTexture(tex);}
  }
  function showCameraPlan(point){
    cameraPlan.hidden=true;
    mapCone=null;
    axonometricCone=null;
    cameraPlan.replaceChildren();
    cameraPlanImage=null;
    if (point.numero===13||point.numero===14) return;
    var id=String(point.numero).padStart(2,'0');
    var currentFloor=mapFloors.find(function (floor) { return floor.rooms.includes(point.numero); });
    var path=currentFloor?'planos/navegacion/planta-'+id+'.png':point.planoCamara||'planos/'+id+'_mapa.png';
    var image=new Image();
    image.alt=translate('Plano de ubicación de la cámara ')+String(point.numero).padStart(2,'0');
    cameraPlanImage=image;
    if (currentFloor) {
      var frame=document.createElement('div');
      frame.className='map-frame map-plan';
      var controls=document.createElement('div');
      controls.className='map-controls';
      var elevation=document.createElement('div');
      elevation.className='map-frame map-elevation';
      var elevationImage=new Image();
      elevationImage.alt=localized('Alzado','Elevation','Élévation')+' · '+translate(currentFloor.label);
      elevationImage.src='planos/navegacion/alzado-'+currentFloor.elevation+'.png';
      elevation.appendChild(elevationImage);
      var axonometry=document.createElement('div');
      axonometry.className='map-frame map-axonometry';
      var axonometricImage=new Image();
      axonometricImage.alt=translate('Planta axonométrica')+' · '+translate(currentFloor.label);
      axonometricImage.src='planos/navegacion/axono-'+id+'.png';
      axonometry.appendChild(axonometricImage);
      mapProjection=currentFloor.projection;
      currentFloor.rooms.forEach(function (number) {
        var target=points.findIndex(function (room) { return room.numero===number; });
        if (target<0) return;
        var coordinates=mapMarkers[number];
        if (number===point.numero&&Object.hasOwn(mapHeadings,number)) {
          mapCone=document.createElement('span');
          mapCone.className='map-cone';
          mapCone.setAttribute('aria-hidden','true');
          mapCone.style.left=coordinates[0]+'%';
          mapCone.style.top=coordinates[1]+'%';
          mapHeading=mapHeadings[number];
          controls.appendChild(mapCone);
          axonometricCone=mapCone.cloneNode();
          axonometricCone.style.left=axonometricMarkers[number][0]+'%';
          axonometricCone.style.top=axonometricMarkers[number][1]+'%';
          axonometry.appendChild(axonometricCone);
          updateMapHeading();
        }
        var button=mapButton(target,pointTitle(points[target]));
        button.className='map-room';
        button.style.left=coordinates[0]+'%';
        button.style.top=coordinates[1]+'%';
        if (number===point.numero) button.setAttribute('aria-current','location');
        controls.appendChild(button);
        var marker=mapButton(target,pointTitle(points[target]));
        marker.className='map-axonometric-room';
        marker.style.left=axonometricMarkers[number][0]+'%';
        marker.style.top=axonometricMarkers[number][1]+'%';
        if (number===point.numero) marker.setAttribute('aria-current','location');
        axonometry.appendChild(marker);
      });
      mapFloors.forEach(function (floor) {
        var target=points.findIndex(function (room) { return room.numero===floor.arrival; });
        if (target<0) return;
        var button=mapButton(target,translate(floor.label));
        button.className='map-floor';
        button.style.top=floor.top+'%';
        button.style.height=floor.height+'%';
        if (floor===currentFloor) button.setAttribute('aria-current','location');
        elevation.appendChild(button);
      });
      frame.append(image,controls);
      var panel=document.createElement('div');
      panel.className='map-panel';
      var drawings=document.createElement('div');
      drawings.className='map-drawings';
      drawings.id='map-drawings';
      drawings.append(frame,elevation,axonometry);
      var toggle=document.createElement('button');
      toggle.type='button';
      toggle.className='map-visibility';
      toggle.setAttribute('aria-controls',drawings.id);
      function setPlanVisibility() {
        drawings.hidden=!plansVisible;
        var label=plansVisible?localized('Ocultar planos','Hide plans','Masquer les plans'):localized('Mostrar planos','Show plans','Afficher les plans');
        toggle.setAttribute('aria-expanded',String(plansVisible));
        toggle.setAttribute('aria-label',label);
        toggle.title=label;
        toggle.textContent=plansVisible?'▾':'▴';
      }
      toggle.addEventListener('click',function () {
        plansVisible=!plansVisible;
        setPlanVisibility();
      });
      setPlanVisibility();
      panel.append(drawings,toggle);
      cameraPlan.appendChild(panel);
    } else {
      cameraPlan.appendChild(image);
    }
    image.onload=function(){if(cameraPlanImage===image)cameraPlan.hidden=false;};
    image.onerror=function(){if(cameraPlanImage===image)cameraPlan.hidden=true;};
    image.src=path;
  }
  function mapButton(index,label) {
    var button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label',label);
    button.title=label;
    button.addEventListener('click',function () { select(index); });
    return button;
  }
  function updateMapHeading() {
    if (mapCone) mapCone.style.rotate=(mapHeading+state.yaw*180/Math.PI)+'deg';
    if (axonometricCone) {
      var angle=mapHeading*Math.PI/180+state.yaw;
      var right=Math.sin(angle),forward=Math.cos(angle);
      var x=mapProjection[0]*forward+mapProjection[1]*right;
      var y=mapProjection[2]*forward+mapProjection[3]*right;
      axonometricCone.style.rotate=Math.atan2(x,-y)*180/Math.PI+'deg';
    }
  }
  var urbanView=document.getElementById('urban-view');
  var urbanEntry=document.getElementById('urban-entry');
  var urbanTourist=document.getElementById('urban-tourist');
  var urbanHistoric=document.getElementById('urban-historic');
  var touristButton=document.getElementById('urban-tourist-button');
  var historicButton=document.getElementById('urban-historic-button');
  var urbanPdf=document.getElementById('urban-pdf');
  var urbanMap=document.getElementById('urban-map');
  var urbanZoom=document.getElementById('urban-zoom');
  urbanEntry.addEventListener('click',selectUrban);
  document.getElementById('urban-back').addEventListener('click',function () {
    select(points.findIndex(function (point) { return point.numero===0; }));
    urbanEntry.focus({preventScroll:true});
  });
  function urbanTitle() { return localized('Contexto urbano','Urban context','Contexte urbain'); }
  function showUrbanMap(historic) {
    urbanTourist.hidden=historic;
    urbanHistoric.hidden=!historic;
    touristButton.setAttribute('aria-pressed',String(!historic));
    historicButton.setAttribute('aria-pressed',String(historic));
    var image=historic?urbanMap:urbanPdf;
    if (!image.hasAttribute('src')) {
      image.src=document.getElementById(historic?'urban-open-png':'urban-open-pdf').href;
    }
  }
  touristButton.addEventListener('click',function () { showUrbanMap(false); });
  historicButton.addEventListener('click',function () { showUrbanMap(true); });
  urbanZoom.addEventListener('input',function () { urbanMap.style.width=(Number(urbanZoom.value)*100)+'%'; });
  function renderUrbanStory() {
    var title=document.getElementById('story-title');
    title.lang=language;
    title.textContent=urbanTitle();
    document.getElementById('point-number').textContent='';
    document.getElementById('counter').textContent='';
    document.getElementById('example-note').hidden=true;
    document.getElementById('story-language-note').hidden=true;
    var body=document.getElementById('story-body');
    var paragraph=document.createElement('p');
    paragraph.lang='la';
    paragraph.textContent='Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';
    var heading=document.createElement('h3');
    heading.textContent=localized('Ortofotografías','Orthophotographs','Orthophotographies');
    body.lang=language;
    body.replaceChildren(paragraph,heading);
    var gallery=document.createElement('div');
    gallery.className='urban-photo-gallery';
    body.appendChild(gallery);
    [1518,1519].forEach(function (number,index) {
      var figure=document.createElement('figure');
      var photo=new Image();
      photo.alt=localized('Ortofotografía de Fuendetodos','Orthophotograph of Fuendetodos','Orthophotographie de Fuendetodos')+' '+(index+1);
      photo.loading='lazy';
      photo.src='assets/contexto-urbano/ortofoto-'+number+'-miniatura.jpg';
      photo.dataset.fullSrc='assets/contexto-urbano/ortofoto-'+number+'.jpg';
      photo.width=480;
      photo.height=360;
      var caption=document.createElement('figcaption');
      caption.textContent=photo.alt;
      figure.append(photoButton(photo),caption);
      gallery.appendChild(figure);
    });
  }
  function selectUrban() {
    if (state.index===-1) return;
    clearTimeout(state.storyTimer);
    state.storyTimer=null;
    state.abort?.abort();
    state.request++;
    if (state.texture&&gl) gl.deleteTexture(state.texture);
    state.texture=null;
    state.index=-1;
    state.renderedIndex=undefined;
    canvas.hidden=loadingDetail.hidden=loading.hidden=missing.hidden=cameraPlan.hidden=true;
    cameraPlanImage=null;
    mapCone=axonometricCone=null;
    urbanView.hidden=false;
    urbanEntry.hidden=true;
    renderNavigation();
    renderUrbanStory();
    var story=document.querySelector('.story');
    story.classList.remove('story-leave','story-enter');
    story.scrollTop=0;
    showUrbanMap(!urbanHistoric.hidden);
    document.getElementById('urban-back').focus({preventScroll:true});
  }
  function select(i){
    var item=points[i];if(!item)return;
    urbanView.hidden=true;
    urbanEntry.hidden=![0,1,13,14].includes(item.numero);
    canvas.hidden=false;
    var story=document.querySelector('.story');
    if(state.storyTimer){clearTimeout(state.storyTimer);state.storyTimer=null;}
    story.classList.remove('story-leave','story-enter');
    state.index=i;
    document.querySelectorAll('.point').forEach(function(button,n){button.setAttribute('aria-current',n===i?'true':'false');});
    document.getElementById('mobile-points').value=String(item.numero);
    location.hash='p'+String(item.numero).padStart(2,'0');
    function showNew(){
      state.renderedIndex=i;
      showCameraPlan(item);renderContent(item);loadPanorama(item);
    }
    if(state.renderedIndex===undefined||state.renderedIndex===i||window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      if(state.renderedIndex!==i)showNew();
      return;
    }
    void story.offsetWidth;
    story.classList.add('story-leave');
    state.storyTimer=setTimeout(function(){
      state.storyTimer=null;
      story.classList.remove('story-leave');
      showNew();
      story.classList.add('story-enter');
    },110);
  }
  var list=document.getElementById('point-list');
  var groups=[
    {from:0,to:0},
    {from:1,to:1,roman:'I',area:'Exterior'},
    {from:2,to:5,roman:'II',area:'Interior',floor:'Planta baja'},
    {from:6,to:10,area:'Interior',floor:'Planta primera'},
    {from:11,to:12,area:'Interior',floor:'Falsa'},
    {from:13,to:14,area:'Exterior'}
  ];
  var mobile=document.getElementById('mobile-points');
  function renderNavigation() {
    list.replaceChildren();
    mobile.replaceChildren();
    groups.forEach(function(group){
    var section=document.createElement('section');section.className='point-group';
    var options=document.createElement('optgroup');options.label=[group.roman,group.area,group.floor].filter(Boolean).map(translate).join(' · ')||translate('Ámbitos');
    if(group.area){var heading=document.createElement('h2');heading.className='group-heading';if(group.roman){var roman=document.createElement('span');roman.className='group-roman';roman.textContent=group.roman;heading.appendChild(roman);}heading.appendChild(document.createTextNode(translate(group.area)));section.appendChild(heading);}
    if(group.floor){var floor=document.createElement('h3');floor.className='group-floor';floor.textContent=translate(group.floor);section.appendChild(floor);}
    points.forEach(function(point,i){
      if(point.numero<group.from||point.numero>group.to)return;
      var button=document.createElement('button');button.type='button';button.className='point';
      var number=document.createElement('b');number.textContent=String(point.numero);button.appendChild(number);
      var copy=document.createElement('span');copy.className='point-copy';copy.textContent=pointTitle(point);
      if(point.detalle){var detail=document.createElement('small');detail.className='point-detail';detail.textContent='['+translate(point.detalle)+']';copy.appendChild(detail);}
      button.appendChild(copy);button.onclick=function(){select(i);};section.appendChild(button);
      var option=document.createElement('option');option.value=String(point.numero);option.textContent=point.numero+' · '+pointTitle(point);options.appendChild(option);
    });list.appendChild(section);mobile.appendChild(options);
    });
    list.querySelectorAll('.point').forEach(function (button,i) {
      button.setAttribute('aria-current',String(i===state.index));
    });
    mobile.value=state.index===-1?'':String(points[state.index]?.numero??0);
  }
  mobile.addEventListener('change',function(){var n=Number(mobile.value);var i=points.findIndex(function(point){return point.numero===n;});if(i>=0)select(i);});
  document.querySelector('.mobile-story-link').addEventListener('click',function(){
    document.getElementById('story').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  });
  function pointerRay(event){
    var rect=canvas.getBoundingClientRect(),t=Math.tan(state.fov*Math.PI/360);
    var x=(2*(event.clientX-rect.left)/rect.width-1)*t*rect.width/rect.height;
    var y=(1-2*(event.clientY-rect.top)/rect.height)*t;
    var length=Math.hypot(x,y,1);
    return {x:x/length,y:y/length,z:-1/length};
  }
  function rotateRay(ray,p,y){
    var cp=Math.cos(p),sp=Math.sin(p),cy=Math.cos(y),sy=Math.sin(y);
    var z=ray.y*sp+ray.z*cp;
    return {x:ray.x*cy-z*sy,y:ray.y*cp-ray.z*sp,z:ray.x*sy+z*cy};
  }
  function angleNear(angle,reference){return reference+Math.atan2(Math.sin(angle-reference),Math.cos(angle-reference));}
  canvas.addEventListener('pointerdown',function(event){
    if(state.dragging||!event.isPrimary)return;
    state.dragging=true;state.pointerId=event.pointerId;
    state.anchor=rotateRay(pointerRay(event),state.pitch,state.yaw);
    canvas.setPointerCapture(event.pointerId);event.preventDefault();
  });
  function stopDrag(event){if(event.pointerId===state.pointerId){state.dragging=false;state.anchor=null;}}
  canvas.addEventListener('pointerup',stopDrag);canvas.addEventListener('pointercancel',stopDrag);
  canvas.addEventListener('lostpointercapture',stopDrag);
  canvas.addEventListener('pointermove',function(event){
    if(!state.dragging||event.pointerId!==state.pointerId||!state.anchor)return;
    var ray=pointerRay(event),anchor=state.anchor;
    var amplitude=Math.hypot(ray.y,ray.z),phase=Math.atan2(-ray.z,ray.y);
    var delta=Math.acos(Math.max(-1,Math.min(1,anchor.y/amplitude)));
    var first=angleNear(phase-delta,state.pitch),second=angleNear(phase+delta,state.pitch);
    var nextPitch=Math.abs(first-state.pitch)<=Math.abs(second-state.pitch)?first:second;
    state.pitch=Math.max(-1.45,Math.min(1.45,nextPitch));
    var rotatedZ=ray.y*Math.sin(state.pitch)+ray.z*Math.cos(state.pitch);
    var nextYaw=Math.atan2(anchor.z,anchor.x)-Math.atan2(rotatedZ,ray.x);
    state.yaw=angleNear(nextYaw,state.yaw);
    draw();
  });
  canvas.addEventListener('wheel',function(event){event.preventDefault();state.fov=Math.max(35,Math.min(95,state.fov+Math.sign(event.deltaY)*4));draw();},{passive:false});window.addEventListener('resize',draw);
  var workspace=document.querySelector('.workspace');var resizer=document.getElementById('panel-resizer');
  var savedWidth=Number(localStorage.getItem('goya-story-width'));
  function setStoryWidth(width,remember){
    if(window.innerWidth<=900)return;
    var rail=window.innerWidth<=1060?220:280;
    var available=workspace.clientWidth-rail-10-(window.innerWidth<=1060?250:320);
    var adjusted=Math.max(300,Math.min(width,available));
    workspace.style.setProperty('--story-width',adjusted+'px');
    resizer.setAttribute('aria-valuenow',Math.round(adjusted));
    resizer.setAttribute('aria-valuemax',Math.round(Math.max(300,available)));
    if(remember)localStorage.setItem('goya-story-width',String(Math.round(adjusted)));
    draw();
  }
  if(Number.isFinite(savedWidth)&&savedWidth>=300)setStoryWidth(savedWidth,false);
  resizer.addEventListener('pointerdown',function(event){resizer.classList.add('dragging');resizer.setPointerCapture(event.pointerId);event.preventDefault();});
  resizer.addEventListener('pointermove',function(event){if(!resizer.hasPointerCapture(event.pointerId))return;setStoryWidth(workspace.getBoundingClientRect().right-event.clientX,true);});
  function stopResize(){resizer.classList.remove('dragging');}resizer.addEventListener('pointerup',stopResize);resizer.addEventListener('pointercancel',stopResize);
  resizer.addEventListener('keydown',function(event){if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;event.preventDefault();var width=parseFloat(getComputedStyle(workspace).getPropertyValue('--story-width'))||440;setStoryWidth(width+(event.key==='ArrowLeft'?20:-20),true);});
  window.addEventListener('resize',function(){var current=Number(localStorage.getItem('goya-story-width'))||440;setStoryWidth(current,false);});
  var languageButtons=document.querySelectorAll('#visit-language button');
  document.getElementById('open-credits').addEventListener('click',function () {
    document.getElementById('credits-dialog').showModal();
  });
  var textLabels=[
    ['#urban-entry-label','Explorar Fuendetodos','Explore Fuendetodos','Explorer Fuendetodos'],
    ['#urban-entry-detail','Mapas y ortofotografías','Maps and orthophotographs','Plans et orthophotographies'],
    ['#urban-back','← Volver a la casa','← Back to the house','← Retour à la maison'],
    ['#urban-view-title','Contexto urbano','Urban context','Contexte urbain'],
    ['#urban-tourist-button','Mapa turístico','Tourist map','Carte touristique'],
    ['#urban-historic-button','Plano histórico','Historic map','Plan historique'],
    ['#urban-open-pdf','Abrir PDF y ampliar ↗','Open and zoom PDF ↗','Ouvrir et agrandir le PDF ↗'],
    ['#urban-open-png','Abrir plano original ↗','Open original map ↗','Ouvrir le plan original ↗'],
    ['#loading-detail','Cargando imagen en alta calidad…','Loading high-quality image…','Chargement de l’image haute qualité…'],
    ['#open-credits','Sobre la visita','About the tour','À propos de la visite'],
    ['#credits-title','Créditos','Credits','Crédits'],
    ['#credits-dialog form button','Cerrar','Close','Fermer'],
    ['.kicker','FUENDETODOS · VISITA VIRTUAL','FUENDETODOS · VIRTUAL TOUR',"FUENDETODOS · VISITE VIRTUELLE"],
    ['header h1','Casa natal de Goya','Goya’s birthplace',"Maison natale de Goya"],
    ['.mobile-select-label','Ámbito de la visita','Tour area',"Espace de la visite"],
    ['.rail-title','Ámbitos','Areas',"Espaces"],
    ['#loading span:last-child','Cargando escena…','Loading scene…',"Chargement de la scène…"],
    ['#missing span','Panorámica pendiente','Panorama unavailable',"Panorama indisponible"],
    ['.viewer-tip','Arrastra para mirar','Drag to look around',"Faites glisser pour regarder autour de vous"],
    ['.wheel-tip',' · Rueda para ampliar',' · Scroll to zoom'," · Molette pour zoomer"],
    ['.mobile-story-link','Ver ficha documental ','Read exhibit notes ',"Lire la fiche documentaire "],
    ['.section-label','FICHA DOCUMENTAL ','EXHIBIT NOTES ',"FICHE DOCUMENTAIRE "],
    ['#example-note','Contenido de muestra: reemplázalo con la ficha de este punto.','Sample content.',"Exemple de contenu."],
    ['#photo-dialog form button','Cerrar ','Close ',"Fermer "],
    ['#photo-previous','← Anterior','← Previous',"← Précédente"],
    ['#photo-next','Siguiente →','Next →',"Suivante →"]
  ];
  var attributeLabels=[
    ['.rail','aria-label','Ámbitos de la visita','Tour areas',"Espaces de la visite"],
    ['#mobile-points','aria-label','Seleccionar vista','Select a view',"Sélectionner une vue"],
    ['.viewer','aria-label','Panorámica de la estancia','Room panorama',"Panorama de la pièce"],
    ['#panorama','aria-label','Panorámica 360 grados; arrastra para mirar alrededor','360° panorama. Drag to look around',"Panorama à 360 degrés. Faites glisser pour regarder autour de vous"],
    ['#panel-resizer','aria-label','Ajustar ancho de la ficha documental','Resize the exhibit notes panel',"Ajuster la largeur de la fiche documentaire"],
    ['#panel-resizer','title','Arrastra para cambiar el ancho de la ficha','Drag to resize the exhibit notes panel',"Faites glisser pour modifier la largeur de la fiche"],
    ['#story','aria-label','Ficha documental','Exhibit notes',"Fiche documentaire"],
    ['#photo-dialog','aria-label','Visor de imágenes del ámbito','Image viewer',"Visionneuse d’images"],
    ['#visit-language','aria-label','Idioma','Language',"Langue"]
  ];
  var creditsContent=document.querySelector('.credits-content');
  var creditTranslations=Array.from(creditsContent.querySelectorAll('[data-en][data-fr]'),function (element) {
    return {element:element,es:element.textContent,en:element.dataset.en,fr:element.dataset.fr};
  });
  function applyLanguage(value) {
    language=value==='fr'||value==='en'?value:'es';
    document.documentElement.lang=language;
    creditsContent.lang=language;
    creditTranslations.forEach(function (credit) {
      credit.element.textContent=credit[language];
    });
    document.title=localized('Visita panorámica · Casa natal de Goya','Virtual tour · Goya’s birthplace','Visite virtuelle · Maison natale de Goya');
    languageButtons.forEach(function (button) {
      button.setAttribute('aria-pressed',String(button.value===language));
    });
    textLabels.forEach(function ([selector,es,en,fr]) {
      document.querySelector(selector).firstChild.nodeValue=localized(es,en,fr);
    });
    attributeLabels.forEach(function ([selector,attribute,es,en,fr]) {
      document.querySelector(selector).setAttribute(attribute,localized(es,en,fr));
    });
    renderNavigation();
    if (state.index===-1) renderUrbanStory();
    if (state.renderedIndex!==undefined) {
      var point=points[state.renderedIndex];
      renderContent(point,true);
      showCameraPlan(point);
      document.getElementById('missing-name').textContent=pointTitle(point);
      if (!missing.hidden) document.getElementById('missing-help').textContent=translate(state.panoramaError);
    }
  }
  languageButtons.forEach(function (button) {
    button.addEventListener('click',function () {
      if (button.value!==language) applyLanguage(button.value);
    });
  });
  applyLanguage('es');
  var matched=location.hash.match(/^#p(\d{1,2})$/);var number=matched?Number(matched[1]):0;var initialIndex=points.findIndex(function(point){return point.numero===number;});
  select(initialIndex>=0?initialIndex:0);
})();
