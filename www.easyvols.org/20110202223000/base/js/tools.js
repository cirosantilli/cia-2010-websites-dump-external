

/**
 * (c) Copyright 2010 Easyvoyage S.A.
 *
 * Module de base, contenant les éléments nécessaires
 * à tous les Javascript d'Easyvoyage.
 *
 * Fonction anonyme de déclaration de classe(s) utiles.
 * Certaines classes/fonctions ne sont visible que par
 * la(es) classe(s) concernée(s) (déclarée(s) ici).
 * Ce mécanisme de fonction anonyme permet de reproduire
 * un système d'encapsulation digne d'un langage de
 * programmation évolué (comme le Java).
 *
 * Cette fonction est exécutée en fin de fichier.
 *
 * @this {Window} le contexte est l'objet window de la page
 */
(function() {
	//'use strict';
	// Raccourci vers l'objet window de la page
	var WIN = this,
			// Sert seulement à représenter le mot-clé 'undefined'
			// (son nom sera raccourci par les optimisations automatiques ; bien plus court que 'undefined')
			UNDEFINED,
			// raccourci vers le "core object"
			CORE = {},
			// Raccourcis vers la variable globale contenant la langue d'affichage : 'ev.lang'
			LANG,
			// Raccourcis vers la variable globale contenant les chemins généraux des contenus statiques : 'ev.path'
			PATH,
			// Constantes représentant les types 'fonction' et 'string'
			TYPE_FUNCTION = 'function', TYPE_STRING = 'string',
			// Constante représentant la propriété console de 'window'
			CONSOLE = 'console',
			// constantes contenant les noms des propriétés de 'arguments' : 'callee' et 'caller'
			CALLEE = 'callee', CALLER = 'caller',
			// synonymes de true et false
			FALSE = !WIN, TRUE = !FALSE,
			// Niveaux de logs existants
			LEVELS = ['NONE', 'FATAL', 'ERROR', 'WARN', 'INFO', 'DEBUG', 'LOG'],
			// Méthodes de logs existantes (selon le niveau)
			METHODS = [UNDEFINED, LEVELS[2], LEVELS[2], LEVELS[3], LEVELS[4], LEVELS[6], LEVELS[6]],
			// Variable contenant le système de logs
			LOG = {/** @type {number} niveau de logs par défaut */ level: 3},
			// Pour activer mode DEBUG pendant chargement des modules principaux
			//LOG = {/** @type {number} niveau de logs par défaut */ level: 5},
			// Raccourcis vers les méthodes du système de logs
			fatalMsg, errorMsg, warnMsg, infoMsg, debugMsg, logMsg;

	// *************************************************
	// ******************** Util ***********************
	// *************************************************

	/**
	 * Affiche le message donné dans le niveau de logs
	 * choisi.
	 *
	 * @param {!number} level Niveau de logs à utiliser.
	 * @param {!string} message Message à afficher.
	 */
	function logByLevel(level, message) {
		// méthode de logs correspondant au niveau de logs demandé
		var meth = METHODS[level],
				// console qui sera utilisée
				console = WIN[CONSOLE];
		//    WIN.console.log('logging message '+message+' with level '+level+'... [meth: '+meth+', console: '+console+']');
		// On teste le niveau de logs, ainsi que l'existance et "l'exécutabilité" de la méthode
		if (meth && (meth = meth.toLowerCase()) && console && typeof console[meth] == TYPE_FUNCTION) {
			// affichage du message
			//      console[meth](message);
			console[meth](LEVELS[level] + ' - ' + message);
		}
	}

	// Si ev existe déjà, on sort
	if (WIN.ev && WIN.ev.core) {
		// on utilise le niveau de logs actif le plus bas pour écrire ça
		logByLevel(Math.min(3, LOG.level), 'core#<init>: déjà défini avant!');
		return;
	}

	// 'WIN.EV=' pour compatibilité ascendante (namespace EV) FIXME [ygally] à virer. Utiliser "WIN.ev"
	// On crée une première version vide de ev. (cela évite de rentrer 2 fois en même temps dans la partie suivante)
	WIN.EV = (WIN.ev = {core: CORE});
	//  logByLevel(LOG.level, 'Core> Easy core en cours de définition!');


	// *************************************************
	// **************** Util (Suite) *******************
	// *************************************************
	function currentTimeMillis() {
		return new Date().getTime();
	}

	/**
	 * Initialisation du système de logs.
	 */
	(function() {
		function stacktrace() {
			var caller = arguments[CALLEE][CALLER] && arguments[CALLEE][CALLER]['arguments'][CALLEE][CALLER], stackText = '', cnt = -1, a, l, i;
			if (caller) {
				stackText += '\n - Stack Trace: ';
				while (caller) {
					++cnt;
					stackText += '\n ' + cnt + ':' + caller.name + '(';
					a = caller['arguments'];
					l = a.length;
					if (l > 0) {
						stackText += a[0].constructor && a[0].constructor.name || '?';
						for (i = 1; i < l; ++i) {
							stackText += ',' + (a[i].constructor && a[i].constructor.name || '?');
						}
					}
					stackText += ')';
					caller = a[CALLEE][CALLER];
				}
			}
			return stackText;
		}

		/**
		 * Crée une fonction qui prendra en charge les logs
		 * du niveau donné.
		 *
		 * @param {number} level niveau de logs de la fonction à créer.
		 * @return {Function} la fonction qui va gérer ce niveau de logs.
		 */
		function createLogHandler(level) {
			/**
			 * Permet de logger un message du bon niveau
			 * de log.
			 *
			 * @param {!(string|Array.<string>)} message message à logger (ou tableau de message à logger).
			 * @param {boolean=} stack permet de préciser si on veut les infos de la pile d'appel.
			 */
			return function(message, stack) {
				//WIN.console.log('logging message '+message+' with level '+level+'...');
				if (LOG.level >= level) {
					//WIN.console.log('logging message '+message+' with level '+level+'... LEVEL OK');
					if (typeof message === 'array') {
						logByLevel(level, message.join(' '));
					}
					else {
						logByLevel(level, message + (stack ? stacktrace() : ''));
					}
					//WIN.console.log('logging message '+message+' with level '+level+'... DONE!');
				}
				//else { WIN.console.warn('logging message '+message+' with level '+level+'... LEVEL PAS OK [>'+LOG.level+']'); }
			};
		}

		/**
		 * Phase de définition réelle du système.
		 */
		(function() {
			var n = LEVELS.length, level;
			while (n) {
				--n;
				level = LEVELS[n];
				LOG[level] = n;
				if (METHODS[n]) {
					LOG[level.toLowerCase()] = createLogHandler(n);
				}
			}
		}()); // Exécution de la définition du système

	}()); // Exécution de l'initialisation du système de logs

	// initialisation des raccourcis vers les méthodes de ev.log
	fatalMsg = LOG.fatal;
	errorMsg = LOG.error;
	warnMsg = LOG.warn;
	infoMsg = LOG.info;
	debugMsg = LOG.debug;
	logMsg = LOG.log;

	/**
	 * Fonction utilitaire permettant d'affecter
	 * une méthode sur un objet donné.
	 *
	 * @param {!Object} object objet dans lequel on va ajouter la méthode.
	 * @param {!string} name nom de la méthode à ajouter.
	 * @param {!Function} method la méthode à ajouter.
	 * @return {!boolean} true si la méthode a bien été ajoutée, sinon false.
	 */
	function addFunction(object, name, method) {
		// si les propriétés de l'objet sont celles attendues alors
		// on fixe la fonction donnée, dans la propriété, de l'objet source donné
		return !!(object && name && typeof method === TYPE_FUNCTION &&
				(object[name] = function() {
					return method.apply(this, arguments);
				}));
	}

	// *************************************************
	// **************** Lang & Path ********************
	// *************************************************
	LANG = {current: WIN.lang || 'fr_FR'}; // Par sécutité, si aucune variable 'window.lang' n'est définie : fr_FR
	WIN.lang = LANG.current; // Et du coup, par sécurité on le remet dans 'window.lang' (FIXME en attendant de n'utiliser plus que ev.lang.current)
	PATH = (WIN.path || {
		cdn: 'http://cdn.easyvoyage.com',
		img: 'http://img.easyvoyage.com',
		js: 'http://cdn.easyvoyage.com/js',
		css: 'http://cdn.easyvoyage.com/styles',
		era: 'http://era.easyvoyage.com'
	}); // Par sécutité, si aucune variable 'window.path' n'est définie : on prend les chemins de Production

	// garbage collect
	// FIXME [ygally] à faire dés que possible. Pour le moment ces variable sont lue à cet endroit précis.
	//  WIN.lang=UNDEFINED;
	//  WIN.path=UNDEFINED;
	//  delete WIN.lang;
	//  delete WIN.path;
	if (!LANG.current) {
		throw 'core#<init>: langue de la page non définie. [window.lang]';
	}
	if (!PATH) {
		throw 'core#<init>: les chemins généraux (vers contenus statiques) non définis. [window.path]';
	}


	// *************************************************
	// ************* Extensions des String *************
	// *************************************************

	if (!String.prototype.trim) {
		/**
		 * Patch pour la classe String.
		 * Supprime les espaces inutiles en début et fin
		 * de la chaîne.
		 */
		String.prototype.trim = function() {
			return this.replace(/(^\s+|\s+$)/g, '');
		};
	}
	if (!String.prototype.capitalize) {
		/**
		 * Patch pour la classe String.
		 * Transforme la première lettre de la chaine
		 * en une majuscule.
		 *
		 * NOTA : seulement si non définie avant
		 */
		String.prototype.capitalize = function() {
			return this.charAt(0).toUpperCase() + this.substring(1);
		};
	}


	// *************************************************
	// *************** Listening support ***************
	// *************************************************

	/**
	 * Fonction privée gérant l'ajout d'un nouveau type d'événement.<br>
	 * Cette fonction ajoute un nouveau tableau de listeners dans la map donnée.
	 * Le nouveau tableau de listeners est ensuite retourné.
	 *
	 * @param {Object} provider : objet maitre de l'objet courant (qui est seul à pouvoir envoyer des événements sur l'objet).
	 * @param {Object} eventMap : map de tous les événements gérés sur cet objet.
	 * @param {string} eventType : nouveau type d'événement à rajouter.
	 */
	function createEventTypeListeners(provider, eventMap, eventType) {
		// Création du tableau de listeners pour le type d'événement donné.
		var listeners = (eventMap[eventType] = []);

		/**
		 * Méthode de propagation d'un événement.
		 *
		 * @param {!Object} supportObject objet ayant le support d'événements.
		 * @param {!Object} source : objet à l'initiative de l'événement (doit être l'objet provider ; aucun autre objet ne peut provoquer d'événement).
		 * @param {?Object=} data : un objet qui peut contenir toutes sortes d'infos transmises par l'objet source.
		 */
		function fire(supportObject, source, data) {
			if (source === provider) {
				var size = listeners.length, i;
				for (i = 0; i < size; ++i) {
					try {
						// chaque listener est appelé dans un bloc try...catch pour éviter de planter
						// le process principal dans un des listener.
						listeners[i].call(supportObject, source, eventType, data);
					}
					catch (exception) {
						errorMsg('core#fire(' + source + '): Exception = ' + exception);
					}
				}
			}
			else {
				errorMsg('core#fire(' + source + "): Error = La source de l'événement n'est pas le Provider de l'objet support [" + provider + ']');
			}
		}

		// On stocke la fonction de propagation sur le tableau de listeners
		listeners.fire = fire;

		// On retourne le tableau de listeners créé
		return listeners;
	}

	/**
	 * Permet d'ajouter un listener à l'objet du contexte courant pour
	 * un type d'événement donné.<br>
	 * <br>
	 * NOTA : contexte 'this' = objet courant du support d'événements.
	 *
	 * @param {!Object} provider objet maitre de l'objet courant (qui est seul à pouvoir envoyer des événements sur l'objet).
	 * @param {!Object} eventMap map de tous les événements gérés sur cet objet.
	 * @param {!string} eventType type d'événement concernant le listener.
	 * @param {!Function} listener listener à ajouter à la liste du type d'événement donné.
	 */
	function addListener(provider, eventMap, eventType, listener) {
		// si le type n'est pas une chaine de caractères, on sort
		if (typeof eventType != TYPE_STRING) {
			errorMsg('core#_addListener(): eventType must be a string!');
			return;
		}

		// si le listener n'est pas une fonction, on ne l'ajoute pas
		if (typeof listener != TYPE_FUNCTION) {
			errorMsg('core#_addListener(): listener must be a function!');
			return;
		}

		// Récupération du tableau de listener pour le le type d'événement donné.
		// Ou création de ce dernier s'il n'existe pas
		var listeners = (eventMap[eventType] || createEventTypeListeners(provider, eventMap, eventType));

		// Ajout du listener donné à la fin du tableau
		listeners.push(listener);
	}

	/**
	 * Permet de générer un événement sur l'objet du support
	 * pour un type d'événement donné.
	 *
	 * @param {!Object} supportObject objet ayant le support d'événements.
	 * @param {!Object} source initiateur de l'événement.
	 * @param {!Object} eventMap map de tous les événements gérés sur cet objet.
	 * @param {!string} eventType type d'événement à générer.
	 * @param {?*=} data un objet qui peut contenir toutes sortes d'infos transmises par l'objet source.
	 */
	function fireEvent(supportObject, source, eventMap, eventType, data) {
		// si le type n'est pas une chaine de caractères, on sort
		if (typeof eventType != TYPE_STRING) {
			// FIXME factoriser les erreurs
			errorMsg('core#_fireEvent(): eventType must be a string!');
			return;
		}

		// s'il n'y a pas de listener pour le type donné, on sort
		if (!eventMap[eventType]) {
			// FIXME factoriser les erreurs
			infoMsg('core#_fireEvent(): no listener for this eventType! [src:' + source + ',typ:' + eventType + ',dt:' + data + ']');
			return;
		}

		// propagation de l'événement
		eventMap[eventType].fire(supportObject, source, data);
	}

	/**
	 * addLS (add Listening Support).<br>
	 * <br>
	 * Fonction permettant d'attribuer un système d'écoute d'événements
	 * à n'importe quel objet.
	 *
	 * @param {!Object} object objet qui doit supporter l'écoute d'événements.
	 * @param {!Object} provider objet qui est seul à pouvoir envoyer des événements sur l'objet.
	 * @return {boolean} <code>true</code> si tout s'est bien passé, <code>false</code> sinon.
	 */
	function addListeningSupport(object, provider) {
		if (!object || !provider) {
			errorMsg('core#_addListeningSupport(' + object + ', ' + provider + "): l'objet support et le Provider ne doivent pas être nuls.");
			return FALSE;
		}
		if (typeof object.isTheProvider == TYPE_FUNCTION) {
			// Si le support a déjà été ajouté ... 2 choix
			if (object.isTheProvider(provider)) {
				// si le provider est celui qui a été utilisé précédemment, on sort et on renvoi ok
				infoMsg('core#_addListeningSupport(' + object + ', ' + provider + "): l'objet supporte déjà les événments.");
				return TRUE;
			}
			// sinon, on affiche une erreur, on sort et on renvoi pas ok
			errorMsg('core#_addListeningSupport(' + object + ', ' + provider + "): l'objet supporte déjà les événments et le Provider est différent.");
			return FALSE;
		}
		// Map de <eventType, listeners> (pour listening support de l'objet donné)
		var eventMap = {};

		//FIXME Another method or property already exists with that name

		/**
		 * Permet d'ajouter un listener à l'objet (correspondant au contexte 'this')
		 * pour le type d'événement donné.<br>
		 * <br>
		 * Chaque listener est une fonction à appeler avec en paramètre :
		 * - source : l'objet à l'initiative de l'événement
		 * - eventType : le type d'événement donné
		 * - data : un objet qui peut contenir toutes sortes d'infos transmises par l'objet source
		 * ... et le contexte lors de l'appel de cette fonction est :
		 * - this = l'objet sur lequel l'événement est généré

		 * @see #fireEvent(source, eventType, data)
		 *
		 * @param {!string} eventType nouveau type d'événement à rajouter.
		 * @param {!Function} listener listener à ajouter à la liste du type d'événement donné.
		 */
		object.addListener = function(eventType, listener) {
			// ajout du listener en utilisant la fonction interne
			addListener(provider, eventMap, eventType, listener);
		};

		/**
		 * Permet de générer un événement sur l'objet donné pour un type d'événement donné.
		 *
		 * @param {!Object} source initiateur de l'événement.
		 * @param {!string} eventType type d'événement à générer.
		 * @param {?Object=} data un objet qui peut contenir toutes sortes d'infos transmises par l'objet source.
		 */
		object.fireEvent = function(source, eventType, data) {
			// génération de l'événement en utilisant la fonction interne
			fireEvent(object, source, eventMap, eventType, data);
		};

		/**
		 * Permet de comparer le provider qui a été utilisé pour ajouter le support d'événements.
		 *
		 * @param {!Object} oneProvider le provider à comparer.
		 * @return {boolean} true si c'est le bon provider (qui est seul à pouvoir envoyer des événements sur l'objet), sinon false.
		 */
		object.isTheProvider = function(oneProvider) {
			return provider === oneProvider;
		};

		// tout s'est bien passé
		return TRUE;
	}

	// *************************************************
	// *********** Simple Listenning Support ***********
	// *************************************************

	/**
	 * Fonction qui construit un wrapper permettant à la fonction
	 * donnée d'avoir moins de paramètres que nécessaire pour le
	 * listener.<br>
	 * La fonction "wrapper" sera une fonction l'englobant qui elle
	 * gérera les paramètres supplémentaires.<br>
	 * <br>
	 * On veut ici ne gérer que les événements de type choisi à
	 * l'avance et l'objet source sera toujours l'objet support
	 * lui-même. Le seul paramètre qui pourra changer d'un événement
	 * à l'autre est 'data'.
	 *
	 * @param {!Object} supportObject objet ayant le support d'événements.
	 * @param {?Function} eventHandler la fonction encapsuler.
	 * @return {?Function} la fonction "wrapper" (ou null si le paramètre donné est <code>null</code> ou n'est pas une fonction).
	 */
	function getWrapperFunction(supportObject, eventHandler) {
		if (typeof eventHandler == TYPE_FUNCTION) {
			return function(source, eventType, data) {
				//debugMsg('generic wrapperFunction('+source+', '+eventType+', '+data+') ['+eventHandler.name+']');
				// on transmet à la fonction interne, seulement le contexte de l'appel et le paramètre 'data'
				eventHandler.call(supportObject, data);
			};
		}
		// si le paramètre eventHandler n'est pas une fonction, on renvoie null
		return null;
	}

	/**
	 * Permet d'ajouter à l'objet donné, une gestion simplifiée
	 * d'un type d'événements.
	 *
	 * @param {!Object} object objet sur lequel il faut ajouter le Support d'événement simplifié.
	 * @param {!string} eventType type des événement à gérer.
	 * @param {string=} addListenerMethodName nom de la méthode qui permet d'ajouter un listener [défaut: add + EVENT_TYPE + Listener() ; ex: event 'test' -> méthode 'addTestListener()'].
	 * @param {string=} fireMethodName nom de la méthode qui permet de générer un événement [défaut: fire + EVENT_TYPE + Event() ; ex: event 'test' -> méthode 'fireTestEvent()'].
	 * @return {boolean} <code>true</code> si tout s'est bien passé, <code>false</code> sinon.
	 */
	function addSimpleListeningSupport(object, eventType, addListenerMethodName, fireMethodName) {
		//FIXME throw si !object ou !eventType ou !eventType.length

		// ajout du support d'événements pour l'objet donné
		// l'objet sera son propre provider (le seul capable de propager des events a ses listeners)
		if (!addListeningSupport(object, object)) {
			// FIXME un message ?
			return FALSE;
		}

		if (typeof addListenerMethodName != TYPE_STRING) {
			addListenerMethodName = 'add' + eventType.capitalize() + 'Listener';
		}
		if (typeof fireMethodName != TYPE_STRING) {
			fireMethodName = 'fire' + eventType.capitalize() + 'Event';
		}
		if (object[addListenerMethodName]) {
			errorMsg('core#_addSimpleListeningSupport(): Cannot create method "#' + addListenerMethodName + '(). Another method or property already exists with that name.');
			return FALSE;
		}
		if (object[fireMethodName]) {
			errorMsg('core#_addSimpleListeningSupport(): Cannot create method "#' + fireMethodName + '(). Another method or property already exists with that name.');
			return FALSE;
		}

		/**
		 * Cette méthode permet d'éxécuter une fonction seulement quand l'objet est prêt.
		 * Si l'objet est déjà prêt, la fonction sera exécutée "maintenant", de manière synchrone.
		 * Sinon, elle sera exécutée de manière asynchrone lorsque l'objet sera prêt.<br>
		 * <br>
		 * NOTA : il ne se passe rien si le paramètre donné est <code>null</code> ou n'est pas une
		 * fonction.
		 *
		 * @param {!Function} asyncFunction fonction à exécuter dés que l'objet est prêt.
		 */
		object[addListenerMethodName] = function(asyncFunction) {
			//On veut ici ne gérer que les événements de type choisi à l'avance.
			var wrapper = getWrapperFunction(object, asyncFunction);
			// On ne fait le traitement que si le wrapper a pu être créé
			// (la seule condition qui l'empêcherait est que le param donné soit invalide : nulle ou pas une fonction)
			if (wrapper) {
				// On ajoute la fonction à la liste des listeners de l'evenement demandé
				object.addListener(eventType, wrapper);
			}
		};

		/**
		 * Fonction permettant de propager un event standard.<br>
		 * Il contiendra juste la donnée fournie en paramètre.
		 *
		 * @param {Object} data : donnée à propager comme contenu de l'event.
		 */
		object[fireMethodName] = function(data) {
			// On propage l'événement
			object.fireEvent(object, eventType, data);
		};

		// tout s'est bien passé
		return TRUE;
	}

	// *************************************************
	// ***************** Ready Support *****************
	// *************************************************

	/**
	 * Permet d'ajouter à l'objet donné, une gestion particulière
	 * de son état d'utilisabilité.
	 *
	 * @param {!Object} object objet sur lequel il faut ajouter le Ready Support.
	 * @return {boolean} <code>true</code> si tout s'est bien passé, <code>false</code> sinon.
	 */
	function addReadySupport(object) {
		// ajout du support d'événements simples de type 'ready' pour l'objet donné
		if (!addSimpleListeningSupport(object, 'ready', 'wait', 'setReady')) {
			return FALSE;
		}

		// On stocke la fonction 'setReady()' générée par le Simple Listening Support
		var innerSetReady = object.setReady;

		// FIXME garder en privé aussi les méthodes de LS addListener/fireEvent et les supprimer de l'objet

		function innerWait(data) {
			// on accepte qu'un seul appel à 'setReady()', on considère l'objet "prêt" dés ce moment
			object.setReady = null;

			// si l'objet possède une méthode #init(), on l'exécute
			if (typeof object.init === TYPE_FUNCTION) {
				object.init();
			}

			/**
			 * On surcharge la méthode 'wait()' pour favoriser l'exécution directe de la
			 * fonction donnée.
			 *
			 * @param {!Function} asyncFunction fonction à exécuter.
			 */
			object.wait = function(asyncFunction) {
				// Même principe que la méthode d'avant...
				var wrapper = getWrapperFunction(object, asyncFunction);
				if (wrapper) {
					try {
						// ... sauf qu'on exécute directement la fonction "wrapper" en lui disant que data = 'already ready', sauf si on a choisi en paramètre
						wrapper.call(object, object, 'ready', data || 'already ready');
					}
					catch (exception) {
						errorMsg('core.readySupport[' + object + ']#wait(): \"direct\"-fire-exception = ' + exception);
					}
				}
			};

			// NOTA : à partir de là, toutes les fonctions donnée à 'wait()' ne seront plus mises
			// en liste d'attente mais exécutées directement
		}

		/**
		 * On surcharge la méthode 'setReady()', pour lui donner un comportement spécifique.<br>
		 * <br>
		 * Cette version de la méthode de propagation d'événement est prévue pour un appel unique.<br>
		 * Cela signifie qu'au premier appel à cette méthode, elle va disparaitre.<br>
		 * <br>
		 * Tant qu'elle n'a as été appelée, on peut accumuler des listeners dans une liste d'attente.
		 * (via la méthode 'wait()'). Lors de l'appel à la fonction 'setReady()', les listeners seront
		 * informés et la méthode 'wait()' sera modifiée, afin d'exécuter directement les fonctions
		 * reçues (au lieu de les mettre en file d'attente).
		 *
		 * @param {?Object=} data un objet qui peut contenir toutes sortes d'infos transmises par l'objet source.
		 */
		object.setReady = function(data) {
			// On se met en attente pour faire le nettoyage ensuite
			object.wait(innerWait);

			// On appelle la méthode interne (privée), en lui donnant data = 'on ready', sauf si on a choisi en paramètre
			innerSetReady.call(object, data || 'on ready');
		};

		// tout s'est bien passé
		return TRUE;
	}


	// 'WIN.EV=' pour compatibilité ascendante (namespace EV) FIXME [ygally] à virer. Utiliser "WIN.ev"
	// on stocke les éléments d'easyvoyage dans la variable 'ev' (dans l'objet 'window')
	WIN.EV = (WIN.ev = {
		core: CORE,
		// Le gestionnaire de logs
		log: LOG,
		// La langue d'affichage de la page
		lang: LANG,
		// Les chemins généraux vers les contenus statiques
		path: PATH,
		// La fonction currentTimeMillis, donnant un timestamp en ms
		ctm: currentTimeMillis,
		// La fonction d'ajout de support d'événements
		addLS: addListeningSupport,
		// La fonction d'ajout de support simplifié d'événements
		addSLS: addSimpleListeningSupport,
		// La fonction d'ajout de support d'événements de type "ready" (basé sur le simplifié)
		addRS: addReadySupport
	});
	infoMsg('core#<init>: OK');


	/*###################################################################
	#####################################################################
	#####################################################################
	#####################################################################
	#####################################################################

	En dessous le Module ev.djs (Dynamic JavaScript) permettant de
	charger des scripts dynamiquement.

	#####################################################################
	#####################################################################
	#####################################################################
	#####################################################################
	###################################################################*/


	/**
	 * Module ev.djs : définition des outils de chargement dynamique
	 * de javascripts.
	 */
	(function() {
		// raccourci vers la package principal d'easyvoyage (ev)
		var EASY = WIN.ev,
				// raccourci vers le document principal de la page
				DOC = WIN.document,
				// raccourci vers fonctions DOM utiles
				ELTS_BY_TAGNAME = 'getElementsByTagName', CREATE_ELEMENT_NS = 'createElementNS', W3_XHTML = 'http://www.w3.org/1999/xhtml',
				// raccourci vers le premier HEAD trouvé dans le document
				HEAD = DOC[ELTS_BY_TAGNAME]('head')[0],
				// constantes chaines utiles
				TAG_SCRIPT = 'script',
				// raccourcis vers le module courant et le module JS Directory (Bibliothèque de JS)
				DJS, JSD,
				// raccourcis vers des méthodes utiles
				delay = WIN.setTimeout,
				// Liste de downloads
				downloadList = {},
				// Variable de travail contenant le tableau des modules à charger dés que djs est prêt
				wantedModules,
				// Types d'évènements
				EVENT_LOAD = 'load', EVENT_ERROR = 'error',
				// Nombre de secondes avant Timeout d'un load
				LOAD_TO = 10,
				// fonction qui ne fait rien
				EMPTY_FUNCTION = function() {},
				// expression régulière permettant de remplacer tous les points (ex: sur un namespace)
				RE_DOT = /\./g,
				// expression régulière permettant de repérer le scheme d'une URL
				RE_SCHEME = /^(https?:\/\/|@|\/)/,
				// expression régulière permettant de remplacer tous les caractères non alphanumériques
				RE_NON_ALHPA = /[^0-9A-Za-z]+/g;

		/**
		 * Fonction permettant de récupérer le fichier js
		 * dont le nom est donné.<br>
		 * Elle permet également de récupérer les modules à
		 * charger qui sont listés dans le paramètre 'load'
		 * (s'il existe) du fichier js donné.<br>
		 * Le fichier donné peut être n'importe où dans la
		 * page (à priori).
		 *
		 * @param {string} filename nom du fichier js.
		 */
		function getScriptLoadParam(filename) {
			// expression régulière de recherche du bon fichier
			//    var srcRegExp=new RegExp('^(.*)'+filename.replace(/\./g,'\\.')+'(\\?load=([^&]+))?(&|$)'),
			var srcRegExp = new RegExp('^(.*)' + filename.replace(/\./g, '\\.') + '(#load=([^&]+))?(&|$)'),
					// get script nodes
					scriptElements = DOC[ELTS_BY_TAGNAME](TAG_SCRIPT),
					// variables de travail (longueur utilisée pour l'iteration, url du fichier, groupe de matching de l'expression régulière)
					i = scriptElements.length, url;
			while (i--) {
				if ((url = scriptElements[i].src)) {
					//debugMsg('djs#getScriptLoadParam(): looking for file '+filename+': '+url);
					//alert('djs#getScriptLoadParam(): looking for file '+filename+': '+url);
					if (url && srcRegExp.test(url) && RegExp.$1 === PATH.js) {
						return (RegExp.$3 || '').split(/,/);
					}
				}
			}
			return UNDEFINED;
		}
		//
		//  /**
		//   * Adaptateur pour fonctions de CallBack.
		//   *
		//   * @param modKey clé du module à charger
		//   * @param callbackName nom de la propriété contenant la fonction à exécuter
		//   */
		//  function callbackAdaptor(modKey, callbackName){
		//    // récup du module 'modKey' dans la liste de downloads
		//    var module=downloadList[modKey];
		//    // on exécute le callback dans un try-catch pour ne pas planter
		//    // tout le JS si une erreur se produit pendant cette exécution
		//    try{
		//      // on vérifie l'existance de la fonction de
		//      // callback et on l'exécute si elle existe.
		//      if(module&&typeof(module[callbackName])==TYPE_FUNCTION){
		//        module[callbackName](modKey, module.u);
		//      }
		//    }
		//    catch(except){
		//errorMsg('djs#callbackAdaptor(): exception: '+except);
		//    }
		//  }

		//  // FIXME on ne devrait pas utiliser ça
		//  function calleeCallerName(args){ return args[CALLEE][CALLER]&&args[CALLEE][CALLER].name||''; }

		/**
		 * Fonction de création d'une gestion d'events pour
		 * tous les browsers pour un module donné en paramètre.
		 *
		 * @param {!string} modKey clé du module à charger.
		 * @return {!Function} la fonction callback générée.
		 */
		function createOnloadHandler(modKey) {
			var module = downloadList[modKey];
			// Si module introuvable, on renvoi rien
			// FIXME il faut afficher une erreur, car on ne devrait jamais passer là
			if (!module) { return EMPTY_FUNCTION; }
			return function() {
				if (!module.ok && (!this.readyState || this.readyState == 'loaded' || this.readyState == 'complete')) {
					module.ok = 1;
					//        if(typeof(module.a)==TYPE_FUNCTION){
					// callbackAdaptor(modKey, 'a');
					//          delay(function (){        callbackAdaptor(modKey, 'a');        }, 500);
					//        }
					module.fireEvent(DJS, EVENT_LOAD, {key: modKey, module: module.ask});
					//        delay(function (){ module.fireEvent(DJS, EVENT_LOAD, {key: modKey, module: module.ask}); }, 500);


					// on supprime le script de son conteneur pour éviter les "memory leak" (notamment sur IE)
					module.s.onload = module.s.onreadystatechange = null;
					if (module.s.parentNode) {
						module.s.parentNode.removeChild(module.s);
					}
				}
				//      else{
				//debugMsg('djs#_createOnloadHandler(): readyState='+this.readyState+' ; modKey='+modKey);
				//      }
			};
		}

		/* On recherche des infos sur le script courant (cf. en dessous)
		 *
		 * Récupération du tableau contenant tous les modules souhaités
		 * (liste de noms de modules séparés par des virgules,
		 * donnée dans le paramètre 'load' du script courant
		 * et transformé en tableau de noms)
		 * FIXME les "getScriptLoadParam('/ev/tools.js')" et "getScriptLoadParam('/tools.js')" sont là pour compatibilité, il faut les virer quand on ne les utilise plus
		 */
		wantedModules = (getScriptLoadParam('/ev/boot.js') || getScriptLoadParam('/ev/core.js') || getScriptLoadParam('/ev/tools.js') || getScriptLoadParam('/tools.js')) || [];
		//  wantedModules.push('csm');
		//debugMsg('djs#<init>: path.js='+PATH.js+' ; modules=['+wantedModules.toString()+']');

		//function loadWantedModules(){
		//  var l=wantedModules.length, i, module;
		//  if((JSD=EASY.jsd)&&typeof JSD.require==TYPE_FUNCTION){
		//    for(i=0; i<l; ++i){
		//      module=wantedModules[i];
		//      if(module){
		//debugMsg("djs#_loadWantedModules(): It's time to load module '"+module+"'");
		//        //delay(function (){ JSD.require(module, simpleOnAfter, simpleOnError); }, 10);
		//        JSD.require(module);
		//      }
		//    }
		//  }
		//  else{
		//errorMsg('djs#_loadWantedModules(): JS Directory loading failed! ['+PATH.js+'/ev/jsd.js]');
		//  }
		//}


		function defaultOnDone(source, eventType, data) {
			//      fatalMsg('djs#_defaultOnDone(): eventType:'+eventType+', key:' + (data&&data.key));
			var module = data.key && downloadList[data.key];
			if (!module) {
				errorMsg('djs#_defaultOnDone(): Module not found. [' + data.key + ']');
				return;
			}
			switch (eventType) {
				case EVENT_LOAD:
					//infoMsg('djs#_defaultOnDone(): Ok for '+data.key+' ('+(module&&module.u)+')');
					break;
				case EVENT_ERROR:
					errorMsg('djs#_defaultOnDone(): Error on ' + data.key + ' (' + (module && module.u) + ') [' + data.error + ']');
					break;
				default:
					warnMsg('djs#_defaultOnDone(): Unknown event type [' + eventType + ']');
					return;
			}
			//    if(data.key=='ev_jsd_core'){
			//      loadWantedModules();
			//    }
		}

		/**
		 * Convertit un objet en chaine de caractères.
		 *
		 * @param {!(string|Object)} object objet à convertir en chaine.
		 * @param {*=} result inutile (sert de variable interne).
		 */
		function objectToString(object, result) {
			if (object.constructor === String) {
				return object;
			}
			result = '{const: ' + (object.constructor && object.constructor.name);
			var prop;
			for (prop in object) {
				if (object.hasOwnProperty(prop)) {
					result += ', ' + prop + ': ' + object[prop];
				}
			}
			return result + '}';
		}

		DJS = (EASY.djs = {
			/**
			 * Charge dynamiquement un (ou plusieurs) fichiers js.
			 *
			 * @param {!(string|Object)} module an url, a namespace (ex: "ev.log") or an object with "ns", "url"
			 *   and optionally "async" properties
			 *   (ex: {ns: "ev.log", url: "http://code.jquery.com/jquery-1.4.4.js", async: true} ).
			 * @param {Function=} afterLoad (optionnel) after load callback (signature callback(source, eventType, data)...)
			 *   'data' contains an object like {module: value of given "module" param...}.
			 * @param {Function=} afterError (optionnel) after error callback (signature callback(source, eventType, data)...)
			 *   'data' contains an object like {module: value of given "module" param..., error: the error that occured...}.
			 */
			load: function(module, afterLoad, afterError) {
				var modKey, modUrl, script;
				if (typeof module == TYPE_STRING) {
					if (RE_SCHEME.test(module)) {
						module = module.replace(/^@/, '');
						modKey = module.replace(RE_NON_ALHPA, '_');
						modUrl = module;
					}
					else {//FIXME voir si on le permet c'est peut-être pas indispensable
						modKey = module.replace(RE_DOT, '_');
						modUrl = PATH.js + '/' + module.replace(RE_DOT, '/') + '.js';
					}
				}
				else if (module && module.ns) {
					modKey = module.ns.replace(RE_DOT, '_');
					if (!module.url) {
						module.url = PATH.js + '/' + module.ns.replace(RE_DOT, '/') + '.js';
					}
					modUrl = module.url;
				}
				else {
					errorMsg('djs#load(): "module" param should be : an url, a namespace or an object with "ns", "url" and optionally "async" properties [' + objectToString(module) + ']');
					return;
				}
				if (downloadList[modKey]) {
					// S'il est déjà prévu de télécharger ce module (ou s'il est déjà téléchargé), on sort
					// FIXME accepter de nouveaux listeners onload/onerror si définis plutôt que de laisser tomber complètement
					infoMsg('djs#load(): module "' + objectToString(module) + '" already loaded ');
					(afterLoad || defaultOnDone)(DJS, EVENT_LOAD, {key: modKey, module: module.ask, url: modUrl});
					return;
				}
				afterLoad = afterLoad || defaultOnDone;
				afterError = afterError || defaultOnDone;
				//        fatalMsg('djs#load(): looooooaaaading module "' + modUrl + '"...');
				module = (downloadList[modKey] = {
					ask: module,
					//        k: modKey,
					s: DOC[CREATE_ELEMENT_NS] ? DOC[CREATE_ELEMENT_NS](W3_XHTML, TAG_SCRIPT) : DOC.createElement(TAG_SCRIPT),
					u: modUrl,
					a: !!module.async
					//        ,
					//        a: afterLoad,
					//        e: afterError
				});
				//debugMsg('djs#load(): "module" param : '+objectToString(module));
				script = module.s;
				// on ajoute le support d'évènements sur le module
				EASY.addLS(module, DJS);
				if (typeof afterLoad == TYPE_FUNCTION) {
					// ajout d'un listener pour l'evenement LOAD
					module.addListener(EVENT_LOAD, afterLoad);
				}
				if (typeof afterError == TYPE_FUNCTION) {
					module.addListener(EVENT_ERROR, afterError);
				}

				//alert('script='+script);
				// Cela n'est pas obligatoire (c'est le type par défaut)
				//script.type='text/javascript';
				script.charset = 'iso-8859-1';
				script.src = modUrl;
				script.defer = script.async = module.a;
				//      script.defer=script.async=FALSE;
				// ajout d'events de chargement pour tous browsers
				script.onload = script.onreadystatechange = createOnloadHandler(modKey);
				HEAD.appendChild(script);
				delay(function() { if (!module.ok) { module.fireEvent(DJS, EVENT_ERROR, {key: modKey, module: module.ask, error: 'djs#load()> Time Out ' + LOAD_TO + 's'}); } }, LOAD_TO * 1000);
			}
			//  ,

			//    /**
			//     * Méthode exécutée après le chargement du fichier demandé.
			//     * (utilisation de l'adaptateur de CallBack callbackAdaptor())
			//     */
			//    done: function (){ /*callbackAdaptor(calleeCallerName(arguments), 'a');*/ },
			//    error: function (){ callbackAdaptor(calleeCallerName(arguments), 'e'); }
			//    done: function (){
			//      var n=calleeCallerName(arguments), module=downloadList[n];
			//      delay( function (){ if(module&&module.a&&typeof(module.a)==TYPE_FUNCTION){ module.a(n, module.u); } }, 0);
			//    },
			//    error: function (){
			//      var n=calleeCallerName(arguments), module=downloadList[n];
			//      delay(function (){ if(module&&module.e&&typeof(module.e)==TYPE_FUNCTION){ module.e(n, module.u); } }, 0);
			//    }
		});

		debugMsg('djs#<init>: OK');




		/*###################################################################
		#####################################################################
		#####################################################################
		#####################################################################

		Ci-dessous le module JSD (ev.jsd : JS Directory) représentant la
		bibliothèque JS.

		#####################################################################
		###################################################################*/

		(function() {
			// raccourci vers window
			var WIN = this,
					// raccourci vers ev
					EASY = WIN.ev,
					// raccourci vers ev.path (Chemins vers les contenus statiques)
					PATH,
					TRUE = !0,
					FALSE = !1,
					RE_DOT = /\./g,
					reJsOptimized = /\/js\/optim\//;

			PATH = EASY.path;

			/**
			 * Raccourci vers le constructeur de module.
			 *
			 * @param {!(Object.<string, string>|string)} module nom du package (namespace) du module
			 *   (ou objet le représentant, contenant le namespace dans une propriété 'ns').
			 * @param {number=} build numéro (build number) du module [optionnel seulement si le module donné est un objet].
			 * @param {string=} optimizedPath [optionnel] permet de préciser le type
			 *   d'optimisation choisie (répertoire relatif correspondant
			 *   à l'optimisation choisie ; ex: "optim/gg_cc") pour le
			 *   module. [Par défaut : aucune optimisation ; c-a-d. le
			 *   même mode que celui de la page (cf. variable ev.path)].
			 */
			function addModule(module, build, optimizedPath) {
				//debugMsg('jsd#_addModule(): defining "'+module+'"... 0');
				if (typeof module == TYPE_STRING) {
					if (typeof build != 'number') { throw 'jsd#_addModule(): le numéro de "build" doit être un nombre. [' + build + ']'; }
					// construction du module à partir du nom de namespace
					module = {
						ns: module, // nom du package
						bld: '?b' + build,
						async: TRUE // par défaut, chargement asynchrone
					};
				}
				if (!module) {
					throw 'jsd#_addModule(): l\'object module n\'est pas correct [' + module + ']';
				}
				if (typeof module.ns != TYPE_STRING) {
					throw 'jsd#_addModule(): la propriété "ns" du module doit être définie. [' + module.ns + ']';
				}
				//debugMsg('jsd#_addModule(): defining "'+module.ns+'"... 1');
				// chemin relatif (initial) du module
				var path = module.ns.replace(RE_DOT, '/') + '.js';
				//debugMsg('jsd#_addModule(): defining "'+module.ns+'"... 2 [bld: '+path+']');
				// potentielle correction du chemin en fonction du paramètre d'optimisation
				// (si et seulement si le chemin n'est pas déjà un chemin d'optimisation)
				if (optimizedPath && !reJsOptimized.test(PATH.js)) {
					path = optimizedPath + '/' + path;
				}
				//debugMsg('jsd#_addModule(): defining "'+module.ns+'"... 3 [bld: '+path+']');
				// si la propriété 'bld' (suffixe de build) n'est pas défini, on le fixe à ''
				if (!module.bld) {
					module.bld = '';
				}
				//debugMsg('jsd#_addModule(): defining "'+module.ns+'"... 4 [bld: '+module.bld+']');
				// si aucune url définie, définition de l'URL complète
				if (!module.url) {
					module.url = PATH.js + '/' + path + module.bld;
				}
				//debugMsg('jsd#_addModule(): defining "'+module.ns+'"... 5 [url: '+module.url+']');
				// stockage du module dans la bibliothèque
				JSD[module.ns.replace(RE_DOT, '_')] = module;
			}

			/**
			 * Méthode permettant de déclencher le chargement d'un
			 * module s'il n'est pas déjà dans la page.
			 * @param {!string} module nom de package (namespace) du module à charger.
			 * @param {Function=} onLoad fonction callback (optionnel) à appeler après le chargement.
			 * @param {Function=} onError fonction callback (optionnel) à appeler en cas d'erreur.
			 * @return {boolean} false si quelque chose s'est mal passé, sinon true.
			 */
			function requireOne(module, onLoad, onError) {
				// clé du module permettant de lister ceux qui sont déjà chargés
				var modKey = (typeof module == TYPE_STRING) && module.replace(RE_DOT, '_'),
						// variable référençant le module
						mod;
				if (!modKey) {
					errorMsg('jsd#_requireOne(): the given module key is not correct. [' + module + ']');
					return FALSE;
				}
				// récupération du module (s'il est défini dans la bibliothèque de modules)
				mod = JSD[modKey];
				/**
				 * Permet d'encapsuler le callback et d'effectuer une
				 * tâche avant de l'appeler : informer la bibliothèque
				 * que le module est chargé.
				 */
				function onLoadWrapper() {
					mod.ok = TRUE;
					infoMsg('jsd#_requireOne_onLoadWrapper(): module is now OK [' + objectToString(module) + ']');
					if (typeof onLoad == TYPE_FUNCTION) {
						onLoad.apply(WIN, arguments);
					}
				}
				if (!mod) {
					if (DJS) {
						mod = (JSD[modKey] = {ns: module, async: TRUE});
						//infoMsg('jsd#require(): The wanted module is not in JS Directory. Nevermind! Trying to load... ["'+module+'"]');
						DJS.load(mod, onLoadWrapper, onError);
						return TRUE;
					}
					warnMsg('jsd#_requireOne(): the wanted module is not in JS Directory. ["' + module + '"]');
					return FALSE;
				}
				if (mod.ok) {
					infoMsg('jsd#_requireOne(): the wanted module ("' + module + '") is already loaded.');
					if (typeof(onLoad) == 'function') {
						onLoad(DJS, EVENT_LOAD, {key: modKey, module: module, url: mod.url});
					}
				}
				else if (DJS) {
					debugMsg('jsd#_requireOne(): loading module with DJS... [' + objectToString(module) + ']');
					DJS.load(mod, onLoadWrapper, onError);
				}
				else {
					errorMsg('jsd#_requireOne(): the DJS library is not available (ev/djs.js). It is needed for dynamic loading of missing modules.');
					return FALSE;
				}
				return TRUE;
			}

			/**
			 * Méthode permettant de déclencher le chargement d'un
			 * module s'il n'est pas déjà dans la page.
			 *
			 * @param {!Array.<string>} modules tableau des noms de packages (namespaces) des modules à charger.
			 * @param {Function=} onLoad fonction callback (optionnel) à appeler après le chargement.
			 * @param {Function=} onError fonction callback (optionnel) à appeler en cas d'erreur.
			 * @return {boolean} false si quelque chose s'est mal passé, sinon true.
			 */
			function require(modules, onLoad, onError) {
				debugMsg('jsd#_require(): loading "' + modules.join(', ') + '" with callbacks :\nload="' + onLoad + '"\nand error="' + onError + '"');
				if (modules.length > 1) {
					// S'il y a encore des choses à charger après, on crée un callback qui chargera les suivants en cascade
					return requireOne(modules[0], function(a, b, data) {
						infoMsg('jsd#_require(): on load "' + data.key + '". Processing next...');
						modules.shift();
						return require(modules, onLoad, onError);
					}, onError);
				}
				// sinon (c'est la condition de sortie), on utilise les callbacks fournis
				debugMsg('jsd#_require(): loading last module "' + modules[0] + '" with callbacks :\nload="' + onLoad + '"\nand error="' + onError + '"');
				return requireOne(modules[0], onLoad, onError);
			}


			// Construction de l'annuaire
			JSD = (EASY.jsd = {
				/**
				 * Accesseur vers l'outil de chargement de modules.
				 *
				 * @param {!string} modules noms de packages (namespaces) des modules à charger.
				 * @param {Function=} onLoad fonction callback (optionnel) à appeler après le chargement.
				 * @param {Function=} onError fonction callback (optionnel) à appeler en cas d'erreur.
				 */
				require: function(modules, onLoad, onError) {
					var mods = [], m = 0, args = arguments, len = args.length, ldCallback, errCallback;
					if (len > 1) {
						--len;
						errCallback = args[len];
						if (typeof errCallback == TYPE_FUNCTION) {
							if (len > 1) {
								--len;
								ldCallback = args[len];
								if (typeof ldCallback != TYPE_FUNCTION) {
									++len;
									ldCallback = errCallback;
									errCallback = UNDEFINED;
								}
							}
							else {
								ldCallback = errCallback;
								errCallback = UNDEFINED;
							}
						}
						else {
							++len;
							errCallback = UNDEFINED;
						}
					}
					while (m < len) {
						mods.push(args[m]);
						++m;
					}
					debugMsg('jsd#require(): invoking require() with modules=' + mods.length + ' load=' + ldCallback + ' err=' + errCallback);
					// invocation de la fonction de traitement réel
					return require.call(WIN, mods, ldCallback, errCallback);
				},

				/**
				 * Accesseur vers l'outil d'ajout de modules.
				 *
				 * @param {!(Object|string)} module nom du package (namespace) du module (ou objet le représentant).
				 * @param {!number} build numéro (build number) du module.
				 * @param {string=} optimizedPath [optionnel] permet de préciser le type
				 *   d'optimisation choisie (répertoire relatif correspondant
				 *   à l'optimisation choisie ; ex: "optim/gg_cc") pour le
				 *   module. [Par défaut : aucune optimisation ; c-a-d. le
				 *   même mode que celui de la page (cf. variable ev.path)].
				 */
				addModule: function(module, build, optimizedPath) {
					addModule.apply(WIN, arguments);
				}
			});

			// Un module prédéfini dans la bibliothèque standard (FIXME voir si on le met ailleurs)
			addModule('ev.20100903', 201010121819, 'optim/gg_cc');
			// FIXME à mettre ailleurs
			addModule('ev.log', 201008110000);
			//    addModule('ev.gui.log', 201008110000);
			//    addModule('ev.test', 201008110000);
			// Initialisation des répertoires standards de la bibliothèque (FIXME à compléter/corriger)
			//    addModule('ev.jsd.dirME', 201010121819);
			//    addModule('ev.jsd.dirMEV', 201010121819);
			//    addModule('ev.jsd.dirMEH', 201010121819);
			//    addModule('ev.jsd.dirME1H', 201010121819);
			//    addModule('ev.jsd.dirMEC', 201010121819);

			debugMsg('jsd#<init>: OK');
			//  }
		}()); // Fin de ev.djs - Exécution

		/*###################################################################
		###################################################################*/

		// Ajout du Ready Support sur notre principal package 'ev'
		// Celui-ci sera considéré comme prêt lorsque le module de sec mngr est prêt
		addReadySupport(EASY);

		/**
		 * Cette fonction est un callback qui va se lancer
		 * via le se-cu-rity Mn-gr.
		 *
		 * @param {?*=} source objet source de l'appel (c'est notre fameux ... ^^).
		 */
		function realPostLoadStart(source) {
			// On s'occupe des choses importantes (se-cu - ri-ty machin)
			if (source && source.src && EASY[source.src]) {
				// mapping de la fonction
				if (addFunction(EASY[source.src], source.nom, source.job)) {
					// appel de la fonction setReady sur l'objet si elle existe
					if (typeof EASY[source.src].setReady === TYPE_FUNCTION) {
						debugMsg('0903#<init>: sec mngr ready');
						// choix des bonnes cl-és (pour Easy et/ou par défaut)
						EASY[source.src].dka = '78abT1p2B_CXoSmEqkl-rOefLM4Ru9HI5QNx6vwDhVWyJKsUtYZ0gF3zAnPcdGij';
						EASY[source.src].dkpv = '3wIFzGG2E7mQExVHt77S2V8w';
						// all is ready
						EASY[source.src].setReady();
					}
					debugMsg('0903#<init>: sec mngr initialized!');
				}
			}

			// On signale aux listeners du package 'ev' que c'est prêt (ev prêt quand le sec mngr est initialisé)
			EASY.setReady();

			var l = wantedModules.length, i, module;
			//      fatalMsg('boot-mods#<init>: '+l+' module(s) to post load.');
			// Ensuite, on charge les modules qui ont été demandés
			for (i = 0; i < l; ++i) {
				if ((module = wantedModules[i])) {
					//          fatalMsg('boot-mods#<init>: module '+module+' to post load.');
					//infoMsg("djs#_onReady(): it's time to load module '"+module+"'");
					if (RE_SCHEME.test(module)) {
						DJS.load(module);
					}
				//        else if(module.charAt(0)=='@'){
				//          DJS.load({ns: module, url: module.substring(1), async: TRUE});
				//        }
					else {
						//          DJS.load({ns: module, async: TRUE});
						JSD.require(module);
					}
				}
			}
		}

		// Ajout du Ready Support sur notre principal module (comme s'il en avait besoin ; cf. mod 0903)
		addReadySupport(CORE);

		/**
		 * Fonction à exécuter à l'arrivée du module du 20100903.
		 */
		function onSecReady() {
			//FIXME remettre les logs (à WARN) à l'arrivée du module 20100903
			// On attends "soit disant" le "core object" , mais il est déjà là
			// (en fait c'est se-cu-rity machin qui gère le ready support du "core object")
			// et on execute la fonction qui va tout régler ^^ !
			CORE.wait(realPostLoadStart);
		}

		// On utilise une première fois le module pour charger la bibliothèque de modules JS (JS Directory)
		//  DJS.load('http://code.jquery.com/jquery-1.4.4.js', function (){ infoMsg('djs#afterLoad(): done jquery!'); });
		//  DJS.load('http://code.jquery.com/jquery-1.4.4.min.js', function (){ infoMsg('djs#afterLoad(): done jquery!'); });
		//  DJS.load('http://code.jquery.com/jquery-1.4.4.min.js');
		//FIXME supprimer les logs (<WARN) jusqu'à l'arrivée du module 20100903
		//  DJS.load('ev.20100903', onSecReady);
		JSD.require('ev.20100903', onSecReady);
	}()); // Fin de ev.djs - Exécution


	/*###################################################################
	#####################################################################
	#####################################################################

	En dessous l'ancien fichier base/js/tools.js utilisé partout.
	Ceci, en attendant de migrer vers l'utilisation unique de ev/core.js

	Pour le moment, les 3 JS suivants sont identiques :
	- js/ev/core.js
	- js/ev/tools.js
	- js/tools.js

	#####################################################################
	###################################################################*/


	/**
	 * Module ev.tools : définition des outils généraux.
	 */
	(function() {
		// raccourci vers la package principal d'easyvoyage (ev)
		var EASY = WIN.ev,
				// raccourci vers le document principal de la page
				DOC = WIN.document,
				// raccourci vers le package ev.tools (pakage principal du fichier courant)
				TOOLS,
				// raccourci vers le package ev.dom (contenant les utilitaires de DOM Scripting)
				DOM,
				// raccourci vers la fonction ev.dom.element (récupération d'éléments HTML par id)
				domElement,
				// raccourcis vers des méthodes utiles
				delay = WIN.setTimeout,
				// raccourcis vers la méthode interdite 'eval()'
				EVAL = eval,
				//  // fonction qui ne fait rien
				//  EMPTY_FUNCTION=function (){},
				// Expression régulière permettant de chercher une chaine de plusieurs espaces (2 ou +)
				REGEXP_SPACE = / {2,}/g;

		// On ne fait rien si le namespace ev.tools a déjà été initialisé
		//FIXME à virer (cela ne devrait plus être utile ici)
		if (EASY.tools) {return;}

		// déclaration du namespace ev.tools
		TOOLS = EASY.tools = {};

		/**
		 * Fonction permettant, si besoin, de définir une fonction
		 * à exécuter après le chargement du fichier donné.
		 *
		 * A priori cette fonction doit être utilisée en fin de fichier
		 * et prendre en paramètre le nom du fichier en question.
		 *
		 * @param {string} jsFile : nom du fichier js.
		 * @deprecated ne doit plus être utilisée, puis à terme, doit être supprimée.
		 */
		TOOLS.onFileLoad = function(jsFile) {
			// expression reguliere permettant de retrouver le ficher demandé
			var PAT_JS_ONLOAD = new RegExp('^.*\\/' + jsFile.replace(/\./g, '\\.').replace(/\//g, '\\/') + '\\?onfileload=(.*)$', 'i'),
					// tableau de tous les srcipts de l'entete HTML de la page (HEAD)
					scriptElements = DOC.getElementsByTagName('head')[0].getElementsByTagName('script'),
					// Nombre de scripts dans le tableau
					len = scriptElements.length,
					// variables de travail
					i, src, loadName;
			// Recherche de l'expression parmis tous les scripts du tableau
			for (i = 0; i < len; ++i) {
				src = scriptElements[i].src;
				if (!src) {continue;}
				if (PAT_JS_ONLOAD.test(src)) {
					loadName = src.replace(PAT_JS_ONLOAD, '$1');
					delay('if(typeof(' + loadName + ')==\'function\'){' + loadName + '();}else{throw new Error(\'On file ' + jsFile + ' load - Fonction non définie : ' + loadName + ' (\'+typeof(' + loadName + ')+\')\');}', 0);
				}
			}
		};

		/**
		 * Copie toutes les propriétés d'un objet dans un autre sauf si la propriété existe déjà dans l'objet de destination
		 * @param {Object} c : objet de destination.
		 * @param {Object} s : objet source.
		 */
		TOOLS.extend = function(c, s) {
			if (!c) {LOG.error('ev.tools.extend: NullPointerException(child cannot be null)');}
			if (!s) {LOG.error('ev.tools.extend: NullPointerException(super cannot be null)');}
			// copie de toutes les propriétés de super vers child
			var p;
			for (p in s) {
				if (c[p] === UNDEFINED || !c.hasOwnProperty(p) && s.hasOwnProperty(p)) {
					c[p] = s[p];
				}
			}
			return c;
		};

		/**
		 * Copie toutes les propriétés d'un objet dans un autre.
		 * Cette fonction ne copie pas les méthodes.
		 * @param {Object} d : objet de destination.
		 * @param {Object} s : objet source.
		 */
		TOOLS.copyProperties = function(d, s) {
			if (!d) {LOG.error('ev.tools.copy: NullPointerException(destination object cannot be null)');}
			if (!s) {LOG.error('ev.tools.copy: NullPointerException(source object cannot be null)');}
			// copie de toutes les propriétés de source vers destination
			var p;
			for (p in s) {
				if (typeof s[p] !== TYPE_FUNCTION) {
					d[p] = s[p];
				}
			}
			return d;
		};

		/**
		 * Copie toutes les propriétés et méthodes d'un objet
		 * dans un autre.
		 * @param {Object} d : objet de destination.
		 * @param {Object} s : objet source.
		 */
		TOOLS.copy = function(d, s) {
			if (!d) {LOG.error('ev.tools.copy: NullPointerException(destination object cannot be null)');}
			if (!s) {LOG.error('ev.tools.copy: NullPointerException(source object cannot be null)');}
			// copie de toutes les propriétés de source vers destination
			var p;
			for (p in s) {
				if (s.hasOwnProperty(p) || typeof s[p] === TYPE_FUNCTION) {
					d[p] = s[p];
				}
			}
			return d;
		};

		/**
		 *
		 * @param {string} chaine formatée en hh:mm.
		 */
		TOOLS.convertToMinute = function(chaine) {
			if (/^([0-9]{1,2}):([0-9]{2})$/.test(chaine)) {
				return parseInt(RegExp.$1, 10) * 60 + parseInt(RegExp.$2, 10);
			}
			LOG.error('ev.tools.convertToMinute: Le paramètre ' + chaine + " n'est pas formaté selon hh:mm");
			return 0;
		};

		/**
		 * Remplacement de la méthode navigator.cookieEnabled
		 * qui ne marche que sur Firefox (cf test
		 * http://fr.selfhtml.org/javascript/objets/affichage/navigator_cookie_enabled.htm)
		 * <br>
		 * Une technique de "closure" est utilisée pour encapsuler
		 * la vérification de la possibilité d'utilisation des
		 * cookies. Cette partie encapsulée crée un cookie et
		 * essaye d'y accéder pour voir s'il a vraiment été créé.
		 * <br>
		 * Une fois la vérification faite on ne conserve que la
		 * valeur obtenue pour la retourner à chaque appel à la
		 * méthode #isCookieEnabled().
		 * <br>
		 * NB : Testée sur Firefox,IE
		 *
		 * @return {boolean} true si et seulement si le navigateur courant
		 *   accepte les cookies ; sinon false.
		 */
		TOOLS.isCookieEnabled = (function() { // tech de "closure"
			// Nom du cookie de test.
			var nameCookieTest = 'ev_testcookie',
					// Expression régulière permettant de retrouver le cookie de test.
					regexCookieTest = new RegExp('(?:; )?' + nameCookieTest + '=([^;]*);?'),
					// création d'un timestamp (nombre considéré comme aléatoire, utilisé juste pour notre test)
					ts = new Date().getTime(),
					// valeur booléenne qui représente la possibilité d'utiliser les cookies sur le navigateur courant
					cookieEnabled,
					// date d'expiration qui permet de supprimer le cookie une fois le test effectué
					dateExpiration;
			// on enregistre le test de cookie pour voir si on peut le relire
			DOC.cookie = nameCookieTest + '=' + ts + ';path=/';
			// on regarde si on peut lire le cookie (on vérifie que le timestamp est bien récupéré)
			cookieEnabled = regexCookieTest.test(DOC.cookie) && ts === parseInt(RegExp.$1, 10);
			// suppression du cookie (méthode simple : on fixe la date d'expiration pour que le cookie expire dans une seconde)
			dateExpiration = new Date();
			dateExpiration.setTime(dateExpiration.getTime() + 1000);
			DOC.cookie = nameCookieTest + '=;path=/;expires=' + dateExpiration.toGMTString();
			// on retourne une fonction qui renverra seulement la valeur booléenne
			return function() {
				return cookieEnabled;
			};
		}());

		///////// DEBUT ev/tools/array.js ///////////
		TOOLS.array = {};

		/**
		 * Fonction utile ajoutant les éléments du 2e tableau
		 * donné dans le premier.
		 * @param {Object} a tableau à compléter.
		 * @param {Object} b tableau à ajouter à la fin du premier.
		 */
		TOOLS.array.append = function(a, b) {
			var i, l = b.length;
			for (i = 0; i < l; ++i) {
				a.push(b[i]);
			}
			return a;
		};

		TOOLS.array.toString = function(a) {
			if (!a) {return '¤';}
			var l = a.length, s = l + '[', i;
			if (l) {
				for (i = 0; i < l; ++i) {
					s += '\n' + a[i];
				}
				s += '\n';
			}
			return s + ']';
		};

		function deepToString(a, s) {
			if (!a) {return '¤';}
			s = s || '';
			var l = a.length, r = s + l + ' [', i;
			if (l) {
				for (i = 0; i < l; ++i) {
					if (a[i] && a[i].constructor === Array) {
						r += '\n' + deepToString(a[i], s + ' ');
					}
					else {
						r += '\n' + s + ' ' + a[i];
					}
				}
				r += '\n' + s;
			}
			return r + ']';
		}
		TOOLS.array.deepToString = deepToString;

		/**
		 * Méthode utile similaire au indexOf applicable
		 * sur les listes en java.
		 *
		 * TODO[poblin] élargir la méthode aux types complexes.
		 *
		 * @param {!Array.<(number|string)>} array tableau à parcourir.
		 * @param {!(number|string)} val valeur cherchée ATTENTION doit être de type simple (integer, string).
		 * @return {!number} le 1er index de array contenant objet, sinon -1.
		 */
		TOOLS.array.indexOf = function(array, val) {
			//on parcourt le tableau et on retourne le 1er index contenant l'objet, sinon -1
			if (!array || !array.length) {
				LOG.error('ev.tools#indexOf - array doit être un tableau non vide');
				return -1;
			}
			if (typeof val != TYPE_STRING && typeof(val) != 'number') {
				LOG.error('ev.tools#indexOf - val doit être de type string ou number');
				return -1;
			}
			var e, i;
			for (i = 0; i < array.length; i++) {
				e = array[i];
				if (e === val) {
					return i;
				}
			}
			return -1;
		};

		/**
		 * retourne un tableau qui est la copie du tableau passé en paramètre.
		 * C'est une copie profonde (les éléments du tableau ne sont pas des référence).
		 *
		 * @param {!Array} tab tableau à copier.
		 * @return {!Array} tableau copié.
		 */
		TOOLS.clone = function(tab) {
			if (!tab) {LOG.error('ev.tools: Le paramètre doit etre un tableau');}
			var output = [], i;
			for (i = 0; i < tab.length; i++) {
				output[i] = tab[i];
			}
			return output;
		};

		///////// DEBUT ev/dom/utils.js ///////////
		/** On s'assure que le namespace ev.dom existe */
		DOM = EASY.dom || (EASY.dom = {});

		/**
		 * La méthode ev.dom.element(String/Element) retrouve un ou plusieurs éléments
		 * dans le DOM. Cette méthode retourne autant d'éléments que de
		 * de paramètre reçus.
		 * Si un paramètre est un élément DOM, il est retourné directement.
		 * Si un paramètre est une chaîne, l'élément DOM correspondant sera
		 * recherché.
		 * NOTA : cette méthode a un résultat quasi identique à la méthode $(elt,...)
		 * de Prototype. Notre méthode est itérative plutôt que recursive, mais arrive
		 * au même résultat.
		 * @param {!(string|Element)} element id du premier élément à retrouver dans le document DOM.
		 * @return {?(Element|Array.<Element>)} si 1 paramètre : un élément DOM ; si plus d'1 paramètre : un tableau d'éléments DOM
		 *   (chaque élément DOM retourné peut-être null ou UNDEFINED si non trouvé).
		 */
		domElement = (DOM.element = function(element) {
			var args = arguments, size = args.length, i;
			if (typeof(element) == TYPE_STRING) {
				element = DOC.getElementById(element);
			}
			// si on fourni un seul paramètre ou aucun, on ne passera pas ici
			// (dans ce cas, le résultat peut être un élément DOM, null ou UNDEFINED)
			if (size > 1) {
				// si on fourni plusieurs paramètres, on se prépare à retourner un tableau d'éléments DOM
				// (dont le premier est celui déjà récupéré)
				element = [element];
				for (i = 1; i < size; ++i) {
					if (typeof args[i] == TYPE_STRING) {
						// si le paramètre est une chaîne, on cherche l'élément DOM correspondant
						// (UNDEFINED ou null si non trouvé), et on l'insère dans le tableau
						element.push(DOC.getElementById(args[i]));
					}
					else {
						// sinon, on insère le paramètre lui-même
						element.push(args[i]);
					}
				}
			}
			// Enfin, on retourne la valeur de element (l'élément de départ seul ou le tableau d'éléments DOM)
			return element;
		});

		/**
		 * Méthode permettant de créer un élément DOM.
		 * L'élément sera créé en XHTML si possible.
		 * @param {string} _tagName : type de balise à créer.
		 */
		DOM.create = function(_tagName) {
			if (DOC.createElementNS) {
				return DOC.createElementNS('http://www.w3.org/1999/xhtml', _tagName);
			}
			return DOC.createElement(_tagName);
		};

		/**
		 * Méthode permettant d'insérer une node
		 * avant une autre dans l'arbre DOM.
		 *
		 * @param {!Element} _newNode noeud à insérer.
		 * @param {!Element} _reference noeud avant lequel il faut l'insérer.
		 */
		DOM.insertAfter = function(_newNode, _reference) {
			var pn = _reference.parentNode;
			if (_reference.nextSibling) {
				pn.insertBefore(_newNode, _reference.nextSibling);
			}else {
				pn.appendChild(_newNode);
			}
		};


		/**
		 * Méthode permettant de créer un noeud texte.
		 *
		 * @param {!string} txt contenu du noeud texte.
		 */
		DOM.createText = function(txt) {
			return DOC.createTextNode(txt);
		};

		/**
		 * Recherche les éléments DOM ayant le nom donné.
		 * @param {!string} tagName nom des tags à retrouver dans l'élément donné (par défaut le document racine).
		 * @param {string=} elt élément DOM dans lequel il faut effectuer la recherche, par défaut 'document' (optionel).
		 * @return {Array.<Element>} un tableau d'éléments DOM ayant le nom recherché.
		 */
		DOM.tags = function(tagName, elt) {
			return (domElement(elt) || DOC).getElementsByTagName(tagName);
		};

		/**
		 * @param {Object} elt élément DOM (ou id de l'élément) duquel on cherche le suivant.
		 * @return {Element|undefined} l'élément DOM suivant l'élément donné (ou undefined si non trouvé).
		 */
		DOM.nextElement = function(elt) {
			do {
				elt = elt.nextSibling;
			} while (elt && elt.nodeType != 1);
			return elt;
		};

		/**
		 * Fonction qui indique si le className d'un élément donné
		 * contient la classe passée en paramètre.
		 * @param {HTMLElement} e : Element DOM à vérifier.
		 * @param {string} _className : nom de la classe recherhée.
		 */
		DOM.hasClass = function(e, _className) {
			e = domElement(e);
			// Locate the class name (allows for mutliple class names)
			if (e && new RegExp('(^|\\s)' + _className + '(\\s|$)').test(e.className)) {
				return TRUE;
			}
			return FALSE;
		};

		/**
		 * Ajoute une classe dans l'attribut class d'un élément
		 * @param {string|Element} e Element DOM (ou id d'élément).
		 * @param {?string} _classToAdd nom de la classe à ajouter.
		 **/
		function addClass(e, _classToAdd) {
			e = domElement(e);
			if (!e) { return; }
			var className = e.className,
					classList = className.split(/\s+/),
					i;
			for (i = 0; i < classList.length; i++) {
				if (classList[i] == _classToAdd) { return; }
			}
			e.className = (className + ' ' + _classToAdd).trim();
		}
		DOM.addClass = addClass;

		/**
		 * Dans une classe contenant "xxx" ou "yyy xxx zzz" on
		 * peut supprimer "xxx" pour obtenir respectivement ""
		 * ou "yyy zzz".
		 * @param {string|Element} e Element DOM (ou id d'élément).
		 * @param {?string} cls nom de la classe à enlever.
		 **/
		function removeClass(e, cls) {
			e = domElement(e);
			if (!e) { return; }
			var className = e.className,
					classList = className.split(/\s+/),
					newClassName = '', i;
			for (i = 0; i < classList.length; i++) {
				if (classList[i] != cls) {
					newClassName += classList[i] + ' ';
				}
			}
			e.className = newClassName.trim();
		}
		DOM.removeClass = removeClass;

		/**
		 * Recherche dans le conteneur donné, les éléments DOM ayant
		 * la classe demandée, le  le type donné.
		 *
		 * @param {!string} cls nom de la classe d'élément à retrouver dans le document DOM.
		 * @param {string} rootElt élément conteneur (ou son id) dans lequel il faut effectuer la recherche ( ex : document ).
		 * @param {string=} tagName type d'élément DOM (ex: li, span, ...) (optionel).
		 * @return {!Array.<Element>} un tableau d'éléments DOM ayant la classe CSS recherchée (vide si rien trouvé).
		 */
		DOM.elementsWithClassIn = function(cls, rootElt, tagName) {
			var resultats = [],
					// Locate the class name (allows for mutliple class names)
					RE = new RegExp('(^|\\s)' + cls + '(\\s|$)'),
					// Limit search by type, or look through all elements
					elements = DOM.tags(tagName || '*', rootElt),
					// variable de travail
					i;
			for (i = 0; i < elements.length; ++i) {
				if (RE.test(elements[i].className)) {
					// If the element has the class, add it for return
					resultats.push(elements[i]);
				}
			}
			// Return the list of matched elements
			return resultats;
		};

		/**
		 * Recherche dans tout le document, les éléments DOM ayant la
		 * classe demandée, et le cas échéant le type donné.
		 *
		 * @param {!string} cls nom de la classe d'élément à retrouver dans le document DOM.
		 * @param {string=} tagName type d'élément DOM (ex: li, span, ...), par défaut tout type d'élément (optionel).
		 * @return {Array.<Element>} un tableau d'éléments DOM ayant la classe CSS recherchée.
		 */
		DOM.elementsWithClass = function(cls, tagName) {
			return DOM.elementsWithClassIn(cls, DOC, tagName);
			// FIXME à virer de là
			//    var resultats=[];
			//    // Locate the class name (allows for mutliple class names)
			//    var RE=new RegExp("(^|\\s)"+cls+"(\\s|$)");
			//    // Limit search by type, or look through all elements
			//    var elements=DOM.tags(tagName||"*");
			//    for(var i=0; i<elements.length; ++i){
			//      if(RE.test(elements[i].className)){
			//        // If the element has the class, add it for return
			//        resultats.push(elements[i]);
			//      }
			//    }
			//    // Return the list of matched elements
			//    return resultats;
		};

		/**
		 * Récupère le texte contenu dans le(s) élément(s) donné(s).
		 *
		 * @param {!(string|Element|Array.<Element>)} elt élément DOM ou son id (ou tableau d'éléments DOM).
		 * @return {!string} le texte contenu dans le(s) élément(s) DOM donné(s).
		 */
		function getText(elt) {
			elt = domElement(elt);
			var t = '', j;
			// If an element was passed, get it's children,
			// otherwise assume it's an array
			elt = elt.childNodes || elt;
			// Look through all child nodes
			for (j = 0; j < elt.length; j++) {
				if (elt[j].nodeType != 1) {
					// If it's not an element, append its text value
					t += elt[j].nodeValue;
					continue;
				}
				// Otherwise, recurse through all the element's children
				t += getText(elt[j].childNodes);
			}
			// Return the matched text
			return t;
		}
		DOM.text = getText;

		/**
		 * Fonction qui indique si le className d'un élément contient la classe passée en paramètre.
		 * @deprecated FIXME utiliser ev.dom.hasClass().
		 **/
		WIN.hasClass = function(e,className) {
			e = domElement(e);
			if (!e) {return FALSE;}
			var classNameElement = e.className,
					classList = classNameElement.split(/\s+/),
					i;
			for (i = 0; i < classList.length; i++) {
				if (classList[i] == className) {return TRUE;}
			}
			return FALSE;
		};

		/**
		 * Ajoute une classe dans l'attribut class d'un élément
		 * @deprecated FIXME utiliser ev.dom.addClass().
		 **/
		WIN.addClass = addClass;

		/**
		 * Dans une classe contenant "xxx" ou "yyy xxx zzz" on
		 * peut supprimer "xxx" pour obtenir respectivement ""
		 * ou "yyy zzz".
		 * @deprecated FIXME utiliser ev.dom.removeClass().
		 **/
		WIN.removeClass = removeClass;

		/**
		 * Effectue la permutation des classes passées en paramètre (class1 et class2) pour
		 * l'élément lui passé en paramètre (e)
		 * Les classes permutées sont rejetées à la fin de l'attribut class de l'élément.
		 * EXEMPLE:
		 * <tag class="xxx yyy">
		 * après l'invocation de swapClasses(tagElement,"xxx","zzz"), devient:
		 * <tag class="yyy zzz">
		 *
		 * @param {!(string|Element)} elt Element DOM (ou son id) sur lequel on doit échanger les classes de style.
		 * @param {!string} class1 nom de la 1ère classe de style de l'échange.
		 * @param {!string} class2 nom de la 2e classe de style de l'échange.
		 **/
		WIN.swapClasses = function(elt, class1, class2) {
			elt = domElement(elt);
			if (!elt) {return;}
			if (DOM.hasClass(elt, class1)) {
				removeClass(elt, class1);
				addClass(elt, class2);
			}
			else if (DOM.hasClass(elt, class2)) {
				removeClass(elt, class2);
				addClass(elt, class1);
			}
		};
		///////// FIN ev/dom/utils.js /////////////

		// FIXME [ygally] A mettre dans un fichier à part (tout ce qui concerne la langue en js : /base/js/ev/lang.js)
		// 4 variables internes : accessibles seulement dans cette
		// fonction anonyme et dans les fonctions créées plus bas.
		// Ceci évite de créer trop de variables globales (seules
		// les 4 fonctions, plus bas, seront accessibles)
		var tabJoursTexteCourt; // jours courts
		var tabJoursTexteLong; // jours entiers
		var tabMoisTexteCourt; // mois courts
		var tabMoisTexteLong; // mois entiers
		// définition du vocabulaire selon la langue
		// par défaut en français.
		switch (LANG.current) {
			case 'es_ES':
				tabJoursTexteCourt = ['dom.', 'lun.', 'mar.', 'mié.', 'jue.', 'vie.', 'sáb.'];
				tabJoursTexteLong = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
				tabMoisTexteCourt = ['', 'ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sep.', 'oct.', 'nov.', 'dic.'];
				tabMoisTexteLong = ['', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
				WIN.submitValueSubmitME = 'Buscar';
				WIN.waitValueSubmitME = 'Espera';
				break;
			case 'it_IT':
				tabJoursTexteCourt = ['dom.', 'lun.', 'mar.', 'mer.', 'gio.', 'ven.', 'sab.'];
				tabJoursTexteLong = ['domenica', 'lunedi', 'martedi', 'mercoledi', 'giovedi', 'venerdi', 'sabato'];
				tabMoisTexteCourt = ['', 'gen.', 'feb.', 'mar.', 'apr.', 'mag.', 'giu.', 'lug.', 'ago.', 'set.', 'ott.', 'nov.', 'dic.'];
				tabMoisTexteLong = ['', 'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
				WIN.submitValueSubmitME = 'Ricercare';
				WIN.waitValueSubmitME = 'In Corso';
				break;
			case 'en_US': // ici en_US = en_GB, mais il peut y avoir des différences pour certains textes
			case 'en_GB':
				tabJoursTexteCourt = ['sun.', 'mon.', 'tue.', 'wed.', 'thu.', 'fri.', 'sat.'];
				tabJoursTexteLong = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
				tabMoisTexteCourt = ['', 'jan.', 'feb.', 'mar.', 'apr.', 'may', 'jun.', 'jul.', 'aug.', 'sep.', 'oct.', 'nov.', 'dec.'];
				tabMoisTexteLong = ['', 'january', 'febrary', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
				WIN.submitValueSubmitME = 'Search';
				WIN.waitValueSubmitME = 'Loading';
				break;
			case 'de_DE':
				tabJoursTexteCourt = ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'];
				tabJoursTexteLong = ['Sonntag', 'Montag', 'Dienstag', 'Mercredi', 'Donnerstag', 'Freitag', 'Samstag'];
				tabMoisTexteCourt = ['', 'Jan.', 'Feb.', 'M\u00E4rz.', 'Apr.', 'Mai.', 'Juni.', 'Juli.', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'];
				tabMoisTexteLong = ['', 'Januar', 'Februar', 'M\u00E4rz', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
				WIN.submitValueSubmitME = 'Suche';
				WIN.waitValueSubmitME = 'Suche';
				break;
			//case "fr_FR": par défaut fr_FR (français)
			default:
				tabJoursTexteCourt = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
				tabJoursTexteLong = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
				tabMoisTexteCourt = ['', 'jan.', 'fév.', 'mar.', 'avr.', 'mai', 'jun.', 'jul.', 'aoû.', 'sep.', 'oct.', 'nov.', 'déc.'];
				tabMoisTexteLong = ['', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
				WIN.submitValueSubmitME = 'Rechercher';
				WIN.waitValueSubmitME = 'En cours';
				break;
		}

		/**
		 * Retourne le texte court correspondant au quantième d'un jour de la semaine. Le quantième est celui utilisé dans la
		 * classe date 0=dimanche, 1=lundi, 2=mardi, 3=mercredi, 4=jeudi, 5=samedi
		 **/
		WIN.getJourTexteCourt = function(value) {
			return tabJoursTexteCourt[Math.abs(value)];
		};

		/**
		 * Retourne le texte long correspondant au quantième d'un jour de la semaine. Le quantième est celui utilisé dans la
		 * classe date 0=dimanche, 1=lundi, 2=mardi, 3=mercredi, 4=jeudi, 5=samedi
		 **/
		WIN.getJourTexteLong = function(value) {
			return tabJoursTexteLong[Math.abs(value)];
		};

		/**
		 * Retourne le texte court correspondant au quantième d'un mois. Contrairement à ce qui est défini dans la classe date
		 * le compte ne débute pas à 0, mais il associe 1=janvier, 2=février, 3=mars, 4=avril, etc...
		 **/
		WIN.getMoisTexteCourt = function(value) {
			return tabMoisTexteCourt[Math.abs(value)];
		};

		/**
		 * Retourne le texte long correspondant au quantième d'un mois. Contrairement à ce qui est défini dans la classe date
		 * le compte ne débute pas à 0, mais il associe 1=janvier, 2=février, 3=mars, 4=avril, etc...
		 **/
		WIN.getMoisTexteLong = function(value) {
			return tabMoisTexteLong[Math.abs(value)];
		};

		/**
		 * Formatte une date en chaine de caractère.
		 * V1 de la fonction. Un seul format de date supporté. JJ mois AAAA. Mois écrit en toute lettre en fonction de la  langue courante.
		 * Utilise les tableaux de données définis dans le fichier
		 *  => Tableau des mois, et jours en texte, en fonction des lang.
		 * FIXME à déplacer vers ev.time.util
		 *
		 * @param {Date} date Date à formatter.
		 * @param {string} format Chaine de caractère donnant le format dedat souhaitée. PAS PRIS ENCORE EN COMPTE.
		 * @return {string} La chaine de caractères formatée.
		 */
		TOOLS.formatDateTo = function(date, format) {
			var day = date.getDate(), // entier indiquant le jour du mois ( 1-31).
					month = date.getMonth(),// Entier indiquant le mois courant.(0-11).
					year = date.getFullYear(),// Entier indiquant l'année courante sur quatre digits.
					out = null;
			out = day.toString() + ' ' + tabMoisTexteLong[month + 1] + ' ' + year.toString();
			return out;
		};

		/**
		 * Permet de créer une date à partir de l'année, le mois
		 * et le jour sans risque de création de dates erronées.
		 *
		 * Cela évite de se retrouver avec une date imprévue
		 * lorsque la date du jour comporte des irrégularités.
		 * (ex: 31 du mois, mois de février, année bissextile)
		 *
		 * L'objet Date se décalant sur une date correcte dés
		 * qu'un élément entré est incorrect, on peut souvent
		 * avoir ce problème de date imprévue. (ex: une date du
		 * jour étant 14/02/2008, lorsqu'on veut initialiser le
		 * 31/05/2008, si on commence par changer le jour, la
		 * date du 31/02/2008 étant erronée, on bascule
		 * directement sur le 02/03/2008, ensuite le mois vient
		 * et on obtient 02/05/2008 qui n'est pas la date
		 * souhaitée.
		 *
		 * Si la date obtenue après nos manipulations est
		 * différente des paramètres, là on sait que c'est
		 * une mauvaise date.
		 *
		 * @param {number} _j : jour de la date (1-31).
		 * @param {number} _m : mois de la date (1-12).
		 * @param {number} _a : année de la date (en 4 chiffres).
		 */
		WIN.createDate = function(_j, _m, _a) {
			// Les deux lignes suivantes convertissent la chaine jour en nombre
			_j--;
			_j++;
			var d = new Date();
			// On force d'abord à Janvier (pour être dans un mois de 31 jours)
			d.setMonth(0);
			// on supprime toutes les données sur l'heure
			d.setHours(0);
			d.setMinutes(0);
			d.setSeconds(0);
			d.setMilliseconds(0);
			// On positionnera ensuite dans l'ordre l'année, le jour et le mois
			d.setFullYear(_a);
			d.setDate(_j);
			d.setMonth(_m - 1);
			return d;
		};

		/**
		 * Indique si la date définie par les quantièmes jour mois an est une date
		 * valide. Retourne le booléen true si la date est valide et postérieure
		 * à maintenant, false sinon.
		 *
		 * @param {number} _j : jour de la date (1-31).
		 * @param {number} _m : mois de la date (1-12).
		 * @param {number} _a : année de la date (en 4 chiffres).
		 */
		WIN.isValidDate = function(_j, _m, _a) {
			var now = new Date();
			var d = WIN.createDate(_j, _m, _a);
			--_m;
			// alert('jour = '+_j+' - '+d.getDate()+'\n'
			// +'mois = '+_m+' - '+d.getMonth()+'\n'
			// +'annee = '+_a+' - '+d.getFullYear());
			if (_j != d.getDate()) {return FALSE;}
			if (_m != d.getMonth()) {return FALSE;}
			if (_a != d.getFullYear()) {return FALSE;}
			if (now.getTime() > d.getTime()) {return FALSE;}
			return TRUE;
		};

		/**
		 * Dans les sélects générés automatiquement, il y a un tag <option> vide (obligatoire pour la validation XHTML). Avant
		 * l'insertion des options calculées, il faut supprimer cette option vide. C'est le rôle de cette fonction
		 *  - s: l'élément select dans lequel on doit supprimet l'option vide
		 */
		WIN.removeOptionInSelect = function(s) {
			var n = s.firstChild;
			while (n) {
				if (n.tagName === 'OPTION') {
					s.remove(n);
					return;
				}
				n = n.nextSibling;
			}
		};

		/**
		 * Retourne un objet option
		 *  - v value de l'option
		 *  - t texte de l'option
		 **/
		WIN.createOption = function(v, t) {
			var o = DOC.createElement('OPTION');
			o.value = v;
			o.text = t;
			return o;
		};

		/**
		 * Ajoute une option dans un select à la suite des options précédents
		 *  - s: l'élément select dans lequel on insére l'option
		 *  - o: l'élément option à insérer
		 **/
		WIN.addOptionInSelect = function(s, o) {
			var i = s.length;
			try {
				s.add(o, null);
			}catch (e1) {
				try {
					s.add(o, i);
				}catch (e2) {}
			}
		};

		/**
		 * Initialise automatiquement le selecteur d'heures avec toutes ses valeurs
		 *  - s: l'élément select à modifier
		 **/
		WIN.initHeures = function(selectElement) {
			//    LOG.debug('initHeures> '+selectElement.id);
			WIN.removeOptionInSelect(selectElement);
			var heure, value;
			for (heure = 0; heure < 24; ++heure) {
				value = '' + heure;
				if (value < 10) {
					value = '0' + heure;
				}
				value += ':00';
				WIN.addOptionInSelect(selectElement, WIN.createOption(value, value));
			}
		};

		/**
		 * Initialise automatiquement le selecteur de jours avec toutes ses valeurs, précision l'élément SELECT doit être structuré comme suit:
		 * <select attributs... ><option></option></select>
		 * Si on renseigne defaultTextJours et defaultValueJours dans l'appel de la fonction, un élément option supplémentaire est ajouté au début de la liste d'options. NOTA: Par défaut HTML affiche toujours le premier élément d'une liste select, pour éventuellement modifier, la valeur par défaut on fera appel à des fonctions JS annexes.
		 * - selectElement: l'élément select à modifier
		 * - defaultTextJours (optionel): un texte éventuel précédant la liste des jours.
		 * - defaultValueJours (optionel): la valeur associée au texte précédent. NOTA: Si l'un ou l'autre des deux paramètres defaultTextJours ou defaultValueJours est
		 * manquant, aucune option supplémentaire n'est alors affichée en début de liste.
		 **/
		WIN.initJours = function(selectElement, defaultTextJours, defaultValueJours) {
			//    LOG.debug('initJours> '+selectElement.id);
			WIN.removeOptionInSelect(selectElement);
			if (defaultTextJours !== UNDEFINED && defaultValueJours !== UNDEFINED) {
				WIN.addOptionInSelect(selectElement, WIN.createOption(defaultValueJours, defaultTextJours));
			}
			var jour, value;
			for (jour = 1; jour <= 31; ++jour) {
				value = '' + jour;
				if (value < 10) {
					value = '0' + jour;
				}
				WIN.addOptionInSelect(selectElement, WIN.createOption(value, jour));
			}
		};

		/**
		 * Initialise automatiquement le selecteur de mois avec toutes ses valeurs, et définit comme mois par défaut
		 * celui défini sur l'ordinateur client
		 *  - selectElement: l'élément select à modifier
		 **/
		WIN.initMois = function(selectElement) {
			//    LOG.debug('initMois> '+selectElement.id);
			WIN.removeOptionInSelect(selectElement);
			var now = new Date(), month = now.getMonth() + 1, year = now.getFullYear(), jour;
			for (jour = 0; jour <= 12; ++jour) {
				// FIXME utiliser ev.lang.getMoisTexteCourt(mois) des qu'elle est dispo
				WIN.addOptionInSelect(selectElement, WIN.createOption((month < 10 ? '0' : '') + month + '/' + year, WIN.getMoisTexteCourt(month) + ' ' + year));
				++month;
				if (month > 12) {
					month = 1;
					++year;
				}
			}
		};

		/**
		 * Effectue la permutation des classes folded et unfolded sur l'élément passé en paramètre.
		 **/
		WIN.foldUnfold = function(e) {
			WIN.swapClasses(e, 'folded', 'unfolded');
		};

		/**
		 * Rend un champ input (ou select) inactif et modifie sa classe CSS
		 * Fonction utilisée par les scripts formXXX.js
		 *  - e: element champ à rendre inactif
		 **/
		WIN.disableInput = function(e) {
			e = domElement(e);
			if (!e) {return;}
			e.disabled = 'disabled';
			removeClass(e, 'enabled');
			addClass(e, 'disabled');
		};

		/**
		 * Rend un champ input (ou select) actif et modifie sa classe CSS
		 * Fonction utilisée par les scripts formXXX.js
		 *  - e: element champ à rendre actif
		 **/
		WIN.enableInput = function(e) {
			e = domElement(e);
			if (!e) {return;}
			e.disabled = '';
			removeClass(e, 'disabled');
			addClass(e, 'enabled');
		};

		/**
		 * Définit l'opacité d'un élément
		 * fonction utilisée par toggle()
		 *  - e: l'élément dont on doit définir l'opacité
		 *  - opacity: opacité donnée à l'élément
		 **/
		WIN.setOpacity = function(e, opacity) {
			e = domElement(e);
			if (!e) {return;}
			if (!e.style) {return;}
			e.style.opacity = opacity;
			e.style.filter = 'alpha(opacity=' + (opacity * 100) + ')';
		};

		// for use with Navigator + Os
		WIN.UNKNOWN = 0;

		// for use with Navigator
		WIN.FIREFOX = 1;
		WIN.MSIE = 2;
		WIN.OPERA = 3;
		WIN.SAFARI = 4;
		WIN.NETSCAPE = 5;
		WIN.CAMINO = 6;
		WIN.KONQUEROR = 7;

		// for use with Os
		WIN.WINDOWS_XP = 1;
		WIN.WINDOWS_VISTA = 2;
		WIN.WINDOWS_2000 = 3;
		WIN.WINDOWS_SERVER_2003 = 4;
		WIN.WINDOWS_98 = 5;
		WIN.MAC_OS_X_PPC = 6;
		WIN.MAC_OS_X_INTEL = 7;
		WIN.LINUX = 8;

		WIN.Navigator = function(ua) {
			// Initialisation des propriétés
			this.id = WIN.UNKNOWN;
			this.version = 0.0;
			// variable temporaire
			var debut;

			// Firefox
			if (ua.indexOf('firefox/') != -1) {
				this.id = WIN.FIREFOX;
				debut = ua.indexOf('firefox/');
				this.version = '' + (ua.substring(debut + 8).match(/[0-9]+\.[0-9]+/));
			}
			// MSIE
			else if (ua.indexOf('msie') != -1) {
				this.id = WIN.MSIE;
				debut = ua.indexOf('msie');
				this.version = '' + (ua.substring(debut + 4).match(/[0-9]+\.[0-9]+/));
			}
			// Opera
			else if (ua.indexOf('opera') != -1) {
				this.id = WIN.OPERA;
				debut = ua.indexOf('opera');
				this.version = '' + (ua.substring(debut + 6).match(/[0-9]+\.[0-9]+/));
			}
			// Safari
			else if (ua.indexOf('safari') != -1) {
				this.id = WIN.SAFARI;
				debut = ua.indexOf('version');
				this.version = '' + (ua.substring(debut + 8).match(/[0-9]+\.[0-9]+/));
			}
			// Netscape
			else if (ua.indexOf('netscape') != -1) {
				this.id = WIN.NETSCAPE;
				debut = ua.indexOf('netscape');
				this.version = '' + (ua.substring(debut + 9).match(/[0-9]+\.[0-9]+/));
			}
			// Camino
			else if (ua.indexOf('camino/') != -1) {
				this.id = WIN.CAMINO;
				debut = ua.indexOf('camino/');
				this.version = '' + (ua.substring(debut + 7).match(/[0-9]+\.[0-9]+/));
			}
			// Konqueror
			else if (ua.indexOf('konqueror/') != -1) {
				this.id = WIN.KONQUEROR;
				debut = ua.indexOf('konqueror/');
				this.version = '' + (ua.substring(debut + 10).match(/[0-9]+\.[0-9]+/));
			}
		};

		WIN.Os = function(ua) {
			// Initialisation des propriétés
			this.os = WIN.UNKNOWN;
			//variables temporaires
			var tab_elt;
			var tab_os;
			var system;

			if (ua.indexOf('opera') != -1) {
				//tab_elt = ua.replace(/[^\(]*(\([^\)]*)\).*/,"$1").split(";");
				//this.os=tab_elt[0];
				tab_elt = ua.split('(');
				tab_os = tab_elt[1].split(';');
				//this.os= =tab_os[0];
				system = tab_os[0];
			}
			else {
				tab_elt = ua.replace(/[^\(]*(\([^\)]*)\).*/, '$1').split(';');
				//tab_elt = ua.split(";");
				//this.os=tab_elt[2];
				system = tab_elt[2];
			}

			//system = system.replace(/^\s+/, "").replace(/\s+$/, "");
			system = system.trim();
			if (system == 'windows nt 5.1') {this.os = WIN.WINDOWS_XP;}
			else if (system == 'windows nt 6.0') {this.os = WIN.WINDOWS_VISTA;}
			else if (system == 'windows nt 5.0') {this.os = WIN.WINDOWS_2000;}
			else if (system == 'windows nt 5.2') {this.os = WIN.WINDOWS_SERVER_2003;}
			else if (system == 'windows 98') {this.os = WIN.WINDOWS_98;}
			else if (system == 'ppc mac os x mach-o' || system == 'ppc mac os x' || system == 'macintosh') {this.os = WIN.MAC_OS_X_PPC;}
			else if (system.indexOf('intel mac os x') > -1) {this.os = WIN.MAC_OS_X_INTEL;}
			else if (system == 'linux') {this.os = WIN.LINUX;}
		};

		/**
		 * Cette classe définit le navigateur de façon générique.
		 **/
		WIN.GenericNavigator = function() {
			var ua = WIN.navigator.userAgent.toLowerCase();
			this.navigator = new WIN.Navigator(ua);
			this.os = new WIN.Os(ua);

			this.getNameNavigator = function() {
				switch (this.navigator.id) {
					case WIN.FIREFOX: return 'Firefox ' + this.navigator.version;
					case WIN.MSIE: return 'Microsoft Internet Explorer ' + this.navigator.version;
					case WIN.OPERA: return 'Opera ' + this.navigator.version;
					case WIN.SAFARI: return 'Safari ' + this.navigator.version;
					case WIN.NETSCAPE: return 'Netscape ' + this.navigator.version;
					case WIN.CAMINO: return 'Camino ' + this.navigator.version;
					case WIN.KONQUEROR: return 'Konqueror ' + this.navigator.version;
					default : return 'Inconnu';
				}
			};
			//alert(this.getNameNavigator());

			this.getNameOs = function() {
				switch (this.os.os) {
					case WIN.WINDOWS_XP: return 'WINDOWS XP';
					case WIN.WINDOWS_VISTA: return 'WINDOWS VISTA';
					case WIN.WINDOWS_2000: return 'WINDOWS 2000 ';
					case WIN.WINDOWS_SERVER_2003: return 'WINDOWS SERVER 2003 ';
					case WIN.WINDOWS_98: return 'WINDOWS 98 ';
					case WIN.MAC_OS_X_PPC: return 'MAC OS X PPC ';
					case WIN.MAC_OS_X_INTEL: return 'MAC OS X INTEL ';
					case WIN.LINUX: return 'LINUX ';
					default: return 'Inconnu';
				}
			};
			//alert(this.getNameOs());

			this.getXMLHttpRequest = function() {
				if (this.id == WIN.MSIE && this.version < 7.0) {// MSIE version <7
					try {
						return new WIN.ActiveXObject('Msxml2.XMLHTTP');
					}
					catch (e1) {
						try {
							return new WIN.ActiveXObject('Microsoft.XMLHTTP');
						}
						catch (e2) {
						}
					}
				}
				else {
					var xmlHttpRequest = new WIN.XMLHttpRequest();
					// Évite un bug du navigateur Safari :
					if (xmlHttpRequest.overrideMimeType) {
						xmlHttpRequest.overrideMimeType('text/xml');
					}
					return xmlHttpRequest;
				}
				throw 'GenericNavigator.getXMLHttpRequest(): could not retreive an XMLHttpRequest instance';
			};
		};
		WIN.genericNavigator = new WIN.GenericNavigator();

		function innerAttributeUpdate(attribute, newJavascript) {
			var idnav = WIN.genericNavigator.navigator.id;
			// Mise à jour du noeud dans tous les cas
			if (idnav == WIN.FIREFOX || idnav == WIN.OPERA || idnav == WIN.SAFARI || idnav == WIN.NETSCAPE || idnav == WIN.CAMINO || idnav == WIN.KONQUEROR) {
				attribute.nodeValue = newJavascript;
			}
			else if (DOC.documentMode == 8) {
				attribute.nodeValue = newJavascript;
			}
			else {
				attribute.nodeValue = function() {
					EVAL(newJavascript);
				};
			}
		}

		/**
		 * Ajoute un comportement javascript dans un attribut d'élément
		 *  - e: l'élément
		 *  - attributeName: nom de l'attribut à modifier
		 *  - newJavascript: le code javascript à ajouter
		 *  - trail: (optionel) si true le javascript est ajouté en fin d'attribut, si false, il est ajouté au début, par
		 *    défaut true;
		 **/
		WIN.addJavascriptToAttribute = function(e,attributeName,newJavascript,trail) {
			e = domElement(e);
			if (!e) {return;}
			if (!attributeName) {return;}
			if (newJavascript === UNDEFINED) {return;}
			if (trail === UNDEFINED) {
				trail = TRUE;
			}
			newJavascript = newJavascript.replace(/^\s*javascript:\s*/, '');
			newJavascript = newJavascript.replace(/\s*;\s*$/, '');

			//var attribute=e.attributes[attributeName];
			var attribute = e.getAttributeNode(attributeName);

			if (attribute && attribute.nodeValue) {
				var oldJavascript = attribute.nodeValue;
				oldJavascript = oldJavascript.replace(/^\s*javascript:\s*/, '');
				oldJavascript = oldJavascript.replace(/\s*;\s*$/, '');
				if (trail) {
					newJavascript = oldJavascript + ';' + newJavascript;
				}
				else {
					newJavascript = newJavascript + ';' + oldJavascript;
				}
			}

			if (!attribute) {
				attribute = DOC.createAttribute(attributeName);
				e.setAttributeNode(attribute);
			}

			// mise à jour réelle de l'attribut
			innerAttributeUpdate(attribute, newJavascript + ';');
		};

		/**
		 * Modifie un comportement javascript dans un attribut d'élément, i.e. crée le code, ou remplace un éventuel Javascript précédemment mis en
		 * place, dans l'attribut désigné.
		 *  - e: l'élément
		 *  - attributeName: nom de l'attribut à modifier
		 *  - newJavascript: le code javascript à appliquer
		 **/
		WIN.modifyJavascriptInAttribute = function(e,attributeName,newJavascript) {
			e = domElement(e);
			if (!e) {return;}
			if (!attributeName) {return;}
			if (newJavascript === UNDEFINED) {return;}

			newJavascript = newJavascript.replace(/^\s*javascript:\s*/, '');
			newJavascript = newJavascript.replace(/\s*;\s*$/, '');

			// var attribute=e.attributes[attributeName];
			var attribute = e.getAttributeNode(attributeName);

			if (!attribute) {
				attribute = DOC.createAttribute(attributeName);
				e.setAttributeNode(attribute);
			}

			// mise à jour réelle de l'attribut
			innerAttributeUpdate(attribute, newJavascript + ';');
		};

		/**
		 * Un bug présent sur IE cause un comportement erratique des tableaux chargés par JSON. En effet, la structure suivante:
		 * [
		 *  {data1},
		 *  {data2},
		 * ]
		 * ne compte en théorie que DEUX datas. Ceci est correctement géré par Firefox, mais IE en compte TROIS, à cause de la
		 * virgule supplémentaire après {data2}. Il est possible que d'autre navigateurs soient sujets au même bug. La fonction
		 * suivante effectue la correction, en supprimant dans le tableau tout élément null.
		 **/
		WIN.normalizeJSONArray = function(dataArray) {
			var newDataArray = [];
			for (var i = 0; i < dataArray.length; i++) {
				if (dataArray[i]) {
					newDataArray.push(dataArray[i]);
				}
			}
			return newDataArray;
		};

		/**
		 * Cette méthode permet de stopper l'évènement en cours sur IE
		 * (Sur les autres navigateurs il suffit de retourner la valeur false)
		 */
		WIN.cancelIEEvent = function() {
			// Traitement spécifique pour le blocage de l'évènement sur IE (pour qu'il ne remonte pas au navigateur)
			if (WIN.genericNavigator.navigator.id == WIN.MSIE && WIN.event) {
				WIN.event.cancelBubble = TRUE;
				WIN.event.returnValue = FALSE;
			}
		};

		/**
		 * Récuperation d'un parametre de l'url.
		 * @param {string} _name : nom du paramètre à récupérer.
		 */
		TOOLS.getParameter = function(_name) {
			//on recupere la query, on supprime le ? de depart, et on divise la chaine dans un tableau avec le separateur &, qui est du coup supprimé
			var pArr = WIN.location.search.substring(1).split('&'),
					i = pArr.length, idx;
			while (i--) {
				// si c'est pas le parametre cherché, on passe au suivant
				if (pArr[i].indexOf(_name)) {continue;}
				idx = pArr[i].indexOf('=') + 1;
				if (idx) {
					return pArr[i].substring(idx);
				}
			}
			return null;
		};

		/**
		 * Recuperation de parametre de l'url.
		 * @deprecated utiliser ev.tools.getParameter(String) - FIXME méthode window.getParameter(String) à supprimer.
		 **/
		WIN.getParameter = TOOLS.getParameter;

		/**
		 * Cette fonction effectue le tranfert d'un jeu de paramètres d'URL vers les propriétés value
		 * d'éléments de la page. Ce transfert s'effectue par le biais de la variable langParamIdArray
		 * qui définit pour chaque paramètre dans une langue donnée l'identifiant de l'élément dont la
		 * value doit être modifié. La liste de ces paramétrage étant stockée dans un tableau d'objets
		 * disposant des propriétés lang, param, et id. lang définit la langue telle qu'elle est définie
		 * pour la page dans ev.lang. param, définit pour la langue précédente, le paramètre d'URL
		 * qui va contenir la valeur à affecter à l'élément. id contient sous forme de chaine, l'identifiant
		 * de l'élément à affecter.
		 * Exemple de la déclaration d'un langParamIdArray en format JSon
		 * [
		 *  {lang: "fr_FR", param: "depart", id: "lieuMEVDepartAller", id2: "iataMEVDepartAller"},
		 *  {lang: "es_ES", param: "origen", id: "lieuMEVDepartAller", id2: "iataMEVDepartAller"},
		 *  {lang: "it_IT", param: "partenza", id: "lieuMEVDepartAller", id2: "iataMEVDepartAller"},
		 *  {lang: "en_EN", param: "departure", id: "lieuMEVDepartAller", id2: "iataMEVDepartAller"},
		 *  {lang: "de_DE", param: "abflug", id: "lieuMEVDepartAller", id2: "iataMEVDepartAller"},
		 *  {lang: "fr_FR", param: "arrivee", id: "lieuMEVArriveeAller", id2: "iataMEVArriveeAller"},
		 *  {lang: "es_ES", param: "destino", id: "lieuMEVArriveeAller", id2: "iataMEVArriveeAller"},
		 *  {lang: "it_IT", param: "destinazione", id: "lieuMEVArriveeAller", id2: "iataMEVArriveeAller"},
		 *  {lang: "en_EN", param: "arrival", id: "lieuMEVArriveeAller", id2: "iataMEVArriveeAller"},
		 *  {lang: "de_DE", param: "ankunft", id: "lieuMEVArriveeAller", id2: "iataMEVArriveeAller"}
		 * ];
		 * @param {Array.<Object>} langParamIdArray tableau d'objets (contenant les propriétés lang, param, id et id2).
		 */
		WIN.transfertLangURLToElement = function(langParamIdArray) {
			if (langParamIdArray) {
				var i, value, elt1, elt2;
				for (i = 0; i < langParamIdArray.length; i++) {
					if (langParamIdArray[i].lang === LANG.current) {
						value = TOOLS.getParameter(langParamIdArray[i].param);
						elt1 = domElement(langParamIdArray[i].id);
						elt2 = domElement(langParamIdArray[i].id2);
						if (value) {
							if (elt1) { elt1.value = value; }
							if (elt2) { elt2.value = value; }
						}
					}
				}
			}
			else {
				errorMsg('tools#transfertLangURLToElement(): langParamIdArray should be correctly defined as an array. [' + langParamIdArray + ']');
			}
		};

		/**
		 * Cette fonction récupère le style passé en paramètre de l'élément passé en paramètre
		 *
		 * Returns the value of a particular style as it actually defined i.e. defined by a
		 * style attribute, or a style sheet, or the default navigator's behaviour.
		 * @param {!(string|Element)} e The element owning the style we get the value.
		 * @param {!string} styleName The style name to look for. Use the same definition as in css-style
		 * not as usually defined in JavaScript (for example: USE border-top-color,
		 * NOT borderTopColor).
		 * @return {!string} A string containing the value or "none" if the style does not exist.
		 */
		WIN.getStyleValue = function(e,styleName) {
			e = domElement(e);
			if (!e) {throw new Error('param elt is not a valid DOM element');}
			if (typeof(styleName) != TYPE_STRING) {throw new Error('styleName is not a valid property name (string)');}
			//variable temporaire
			var value;
			if (WIN.getComputedStyle) {
				var cssStyleDeclaration = WIN.getComputedStyle(e, null);// should never be null
				value = cssStyleDeclaration.getPropertyValue(styleName);// can be empty if the style does not exist
				if (value === '') {throw new Error('unknown style: ' + styleName);}
				else {return value;}
			}
			else if (e.currentStyle) {// Works with MSIE 5+
				// contains the current style of the element (all the styles given by style
				// attribute, css, or default behaviour.
				var currentStyle = e.currentStyle;
				value = currentStyle.getAttribute(styleName);
				// can be null for a composed style name (ex: border-top-color) if
				// the attribute is managed by the navigator.
				// Examples: border-top-color is managed by IE6 and IE7 both navigators
				// change it to borderTopColor. max-width is managed by IE7, but is not
				// by IE6. IE7 uses maxWidth, IE6 uses max-width.
				if (typeof(value) != TYPE_STRING) {
					// While there is a - in styleName, it is removed and the following
					// letter is upper cased.
					// Ex: toto-titi-tutu -> totoTiti-tutu -> totoTitiTutu
					while (styleName.indexOf('-') != -1) {
						// dashAndLetter contains the first - and the following letter
						var dashAndLetter = styleName.charAt(styleName.indexOf('-') + 1);
						styleName = styleName.replace(/-\S{1}/, dashAndLetter.toUpperCase());
					}
					value = currentStyle.getAttribute(styleName);
				}
				if (typeof(value) == TYPE_STRING) {return value;}
				else {return 'none';}
			}
			else {throw new Error('cannot retrieve styleName: ' + styleName);}
		};


		//DEBUG
		// var maxWidth=getStyleValue(paneNode,"max-width");
		//log('max width (by easy : \''+maxWidth+'\')', 'info');
		//log('max width (by proto : \''+protoGetStyle(paneNode, "max-width")+'\')', 'info');
		//String.prototype.camelize=function() {
		// var parts = this.split('-'), len = parts.length;
		// if (len == 1) return parts[0];
		//
		// var camelized = this.charAt(0) == '-'
		// ? parts[0].charAt(0).toUpperCase() + parts[0].substring(1)
		// : parts[0];
		//
		// for (var i = 1; i < len; i++)
		// camelized += parts[i].charAt(0).toUpperCase() + parts[i].substring(1);
		//
		// return camelized;
		// };
		//String.prototype.capitalize=function(){
		// return this.charAt(0).toUpperCase() + this.substring(1).toLowerCase();
		// };
		//WIN.protoGetStyle=function(e, style) {
		// e = domElement(e);
		// if(!e){return null;}
		// style = (style == 'float' || style == 'cssFloat') ? 'styleFloat' : style.camelize();
		// var value = e.style[style];
		// if (!value && e.currentStyle) value = e.currentStyle[style];
		//
		// if (style == 'opacity') {
		// if (value = (e.getStyle('filter') || '').match(/alpha\(opacity=(.*)\)/))
		// if (value[1]) return parseFloat(value[1]) / 100;
		// return 1.0;
		// }
		//
		// if (value == 'auto') {
		// if ((style == 'width' || style == 'height') && (e.getStyle('display') != 'none'))
		// return e['offset' + style.capitalize()] + 'px';
		// return null;
		// }
		// return value;
		// };

		/**
		 * Cette fonction permet de diminuer la valeur de la font-size de l'élément passé en paramètre.
		 * Cette valeur doit être exprimé en pixel.
		 *
		 * @param {!(string|Element)} e est un élément (ou un identifiant d'élément) DOM.
		 * @param {!number} minSize (optionnel) est la valeur minimale que la font-size peut prendre [par défaut : pas de valeur minimale].
		 */
		WIN.decreaseFontSize = function(e, minSize) {
			e = domElement(e);
			if (!e) {return;}
			var fontSize = WIN.getStyleValue(e, 'font-size');
			if (!fontSize.match(/[0-9]+px/)) {
				// On ne peut pas traiter des tailles qui ne sont pas exprimées en px
				return;
			}
			var fontSizeValue = parseInt(fontSize.replace(/px/, ''), 10);
			if (minSize && fontSizeValue <= minSize) {
				// Si une taille minimale est précisée et atteinte, on ne fait rien
				return;
			}
			e.style.fontSize = (fontSizeValue - 1) + 'px';
		};

		/**
		 * Cette fonction permet d'augmenter la valeur de la font-size de l'élément passé en paramètre.
		 * Cette valeur doit être exprimé en pixel.
		 *
		 * @param {!(string|Element)} e est un élément (ou un identifiant d'élément) DOM.
		 * @param {!number} maxSize (optionnel) est la valeur maximale que la font-size peut prendre [par défaut : pas de valeur maximale].
		 */
		WIN.increaseFontSize = function(e, maxSize) {
			e = domElement(e);
			if (!e) {return;}
			var fontSize = WIN.getStyleValue(e, 'font-size');
			if (!fontSize.match(/[0-9]+px/)) {
				// On ne peut pas traiter des tailles qui ne sont pas exprimées en px
				return;
			}
			var fontSizeValue = parseInt(fontSize.replace(/px/, ''), 10);
			if (maxSize && fontSizeValue >= maxSize) {
				// Si une taille maximale est précisée et atteinte, on ne fait rien
				return;
			}
			e.style.fontSize = (fontSizeValue + 1) + 'px';
		};

		/**
		 * expression rationnelle pour extraire le contenu d'une balise XML préfixée par CDATA
		 */
		WIN.stripCDATA = (function() {
			// Variable privée contenant l'expression régulière compilée
			var innerREGEX = /<!\[CDATA\[([^\]]*)\]\]>/;
			return function(txt) {
				var groups = innerREGEX.exec(txt);
				if (groups) {return groups[1];}
				return txt;
			};
		}());

		WIN.getChildNodesByNodeName = function(e,nodeName) {
			e = domElement(e);
			if (!e) {return [];}
			var childNodes = [];
			for (var i = 0; i < e.childNodes.length; i++) {
				if (e.childNodes[i].nodeName == nodeName) {
					childNodes.push(e.childNodes[i]);
				}
			}
			return childNodes;
		};
		WIN.firstChildByNodeName = function(e,nodeName) {
			e = domElement(e);
			if (!e) {return null;}
			for (var i = 0; i < e.childNodes.length; i++) {
				if (e.childNodes[i].nodeName == nodeName) {
					return e.childNodes[i];
				}
			}
			return null;
		};
		WIN.firstChildByNodeType = function(e,nodeType) {
			e = domElement(e);
			if (!e) {return null;}
			for (var i = 0; i < e.childNodes.length; i++) {
				if (e.childNodes[i].nodeType == nodeType) {
					return e.childNodes[i];
				}
			}
			return null;
		};

		/* ########################################## */
		/* ########################################## */
		/* ### OUTILS DE MANIPULATIONS DE CLASSES ### */
		/* ########################################## */
		/* ########################################## */

		/**
		 * Méthode permettant de déclarer un héritage de classe.
		 *
		 * NB : la fonction suivante pourrait ne fonctionner que
		 * sur les navigateur récents :
		 *    function extend(_child, _super){
		 *      _child.prototype.__proto__=_super.prototype;
		 *      _child.prototype.__super=_super;
		 *    }
		 *
		 * @see #isInstanceOf(!Object, !(Object|Function))
		 *
		 * @param {!(Object|Function)} _child classe fille.
		 * @param {!(Object|Function)} _super classe mère de laquelle hérite la classe fille.
		 * @throws si _child est null ou non défini
		 * @throws si _super est null ou non défini
		 * @throws si _child n'est pas une classe (pas de prototype)
		 * @throws si _super n'est pas une classe (pas de prototype)
		 */
		function extend(_child, _super) {
			if (!_child) {throw new Error('Classe.extend: NullPointerException(_child class cannot be null)');}
			if (!_super) {throw new Error('Classe.extend: NullPointerException(_super class cannot be null)');}
			if (!_child.prototype) {throw new Error('Classe.extend: Not a class : ' + _child);}
			if (!_super.prototype) {throw new Error('Classe.extend: Not a class : ' + _super);}
			var p,
					// Hack for reserved name '__proto__'
					pr = '__proto__';

			// copie de toutes les propriétés de _super vers _child
			// (pour compatibilite anciens navigateurs ne supportant pas l'utilisation de prototype.__proto__)
			for (p in _super.prototype) {
				if (typeof(_child.prototype[p]) === 'undefined') {
					_child.prototype[p] = _super.prototype[p];
				}
			}
			// transfert du prototype de _super sur la propriété '__proto__' du prototype de _child (nouveaux navigateur)
			_child.prototype[pr] = _super.prototype;
			// stokage de la référence sur la super classe (pour meilleure performance de la méthode #isInstanceOf
			_child.prototype.__super = _super;
			return _child;
		}

		/**
		 * Fonction permettant de savoir si un objet (ou une classe) est
		 * une instance d'une classe donnée ou d'une classe dérivée.
		 *
		 * NOTA : une classe peut être considérée comme une instance d'une
		 * de ses super classes.
		 *
		 * La classe de l'objet _child doit être _super ou avoir été étendue de
		 * la classe _super ou d'une de ses classes filles (sinon le résultat
		 * sera 'faux').
		 * Toutes les classes de la chaine doivent avoir été étendues via la
		 * méthode extend(). Dans le cas contraire, l'héritage n'est pas
		 * supporté par cette méthode isInstanceOf(). La méthode renverra alors
		 * 'vrai' seulement si _child est une instance directe de la classe
		 * _super.
		 *
		 * @see #extend(!(Object|Function), !(Object|Function))
		 *
		 * @param {!Object} _child instance d'un objet de n'importe quelle classe fille de _super (ou une classe fille de _super, ou _super elle-même).
		 * @param {!(Object|Function)} _super classe mère de laquelle doit hériter la classe fille.
		 * @throws si _child est null ou non défini
		 * @throws si _super est null ou non défini
		 * @throws si _super n'est pas une classe (pas de prototype)
		 * @return {boolean} true si la classe de _child est étendue (directement ou pas) de la classe _super.
		 */
		function isInstanceOf(_child, _super) {
			// FIXME rendre ITERATIVE (c'est quand même plus performant)
			if (!_child) {throw new Error('Classe.isInstanceOf: NullPointerException(_child class cannot be null)');}
			if (!_super) {throw new Error('Classe.isInstanceOf: NullPointerException(_super class cannot be null)');}
			if (!_super.prototype) {throw new Error('Classe.isInstanceOf: Not a class : ' + _super);}

			// si _child n'est pas une classe, c'est une instance d'objet
			if (!_child.prototype) {
				// si la classe de _child est _super, on renvoi vrai (si le navigateur supporte l'héritage de classe, l'opérateur 'instanceof' suffira lorsque la réponse est 'vrai')
				if (_child instanceof _super) {return TRUE;}
				// sinon, si la classe de _child a une super classe, on teste si cette super classe est _super (ou étendue de _super)
				// Pour cela, il suffit de tester de façon récursive, si cette super classe est une instance de _super
				if (_child.__super) {return _child.__super === _super || isInstanceOf(_child.__super, _super);}
				// sinon, on renvoie 'faux' (_child n'est pas une instance de _super)
				return FALSE;
			}

			// si _child est une classe, on teste si cette classe est _super (ou étendue de _super)
			if (_child === _super) {return TRUE;}
			// ... ou, si elle a une super classe étendue de _super
			if (_child.prototype.__super) {return _child.prototype.__super === _super || isInstanceOf(_child.prototype.__super, _super);}
			// sinon, on retourne 'faux' (_child n'hérite pas de _super)
			return FALSE;
		}

		/**
		 * Permet de verifier qu'une classe est définie.
		 *
		 * @param {Object|Function} jsClass nom de classe (ou de namespace) à vérifier.
		 */
		function checkDefined(jsClass) {
			//    LOG.debug("Classe.checkDefined: test d'existance de la classe '"+jsClass+"'");
			if (typeof WIN[jsClass] == TYPE_FUNCTION) {return;}
			// si nom complet (avec namespace)
			var names = jsClass.split(/\./);
			var nameCnt = names.length;
			var lastNamespace = WIN;
			var i = 0;
			while (lastNamespace) {
				lastNamespace = lastNamespace[names[i]];
				++i;
				if (i >= nameCnt) {
					if (typeof lastNamespace == TYPE_FUNCTION) {return;}
					break;
				}
			}
			//throw new Error("Classe.checkDefined: la classe "+jsClass+" n'est pas définie!");
			LOG.error('Classe.checkDefined: la classe ' + jsClass + " n'est pas définie!", TRUE);
		}

		// Mise à disposition dans le namespace (package) des outils pour les classes
		WIN.Classe = {
			extend: extend,
			isInstanceOf: isInstanceOf,
			checkDefined: checkDefined
		};

		/**
		 * Fonction permettant de gerer des onglet de façon générique
		 *
		 * @param {!string} _idBaseBlocOnglet chaine de caractere correspondant a la base commune des ids des bloc correspondant aux onglets.
		 * @param {!string} _idBaseOnglet chaine de caractere correspondant a la base commune des ids des onglets (permet de mettre la class selected sur l'onglet selectionné).
		 * @param {!number} _numOngletCourant numero de l'onglet à afficher.
		 * @param {!number} _nbOnglets nombre total d'onglets.
		 */
		WIN.displayOnglet = function(_idBaseBlocOnglet, _idBaseOnglet, _numOngletCourant, _nbOnglets) {
			if (!_idBaseBlocOnglet) {throw new Error('_idBaseBlocOnglet is not valid');}
			if (!_idBaseOnglet) {throw new Error('_idBaseOnglet is not valid');}
			if (typeof(_numOngletCourant) != 'number') {throw new Error('_numOngletCourant is not a number');}
			if (typeof(_nbOnglets) != 'number') {throw new Error('_nbOnglets is not a number');}

			for (var i = 1; i <= _nbOnglets; ++i) {
				var blocOnglet = domElement(_idBaseBlocOnglet + i);
				if (!blocOnglet) {throw new Error("l'element html dont l'id est : " + _idBaseBlocOnglet + i + " correspondant au bloc de l'onglet courant n'a pas pu etre trouvé");}

				var onglet = domElement(_idBaseOnglet + i);
				if (!onglet) {throw new Error("l'element html dont l'id est : " + _idBaseOnglet + i + " correspondant a l'onglet courant n'a pas pu etre trouvé");}

				if (i == _numOngletCourant) {//on affiche cet element
					blocOnglet.style.display = 'block';
					addClass(onglet, 'selected');
					removeClass(onglet, 'unselected');
				}
				else {//on cache l'element
					blocOnglet.style.display = 'none';
					addClass(onglet, 'unselected');
					removeClass(onglet, 'selected');
				}
			}
		};

		WIN.postLoad = function() {
			//on initialise le tableau qui contiendra les objets
			this.arrayPostLoad = [];
			//cette méthode permet de construire le tableau d'objets contenants les urls des images et leurs éléments correspondants
			this.addIMG = function(eltIMG,urlIMG) {
				if (!eltIMG) {throw new Error('eltIMG is undefined');}
				this.arrayPostLoad.push({elt: eltIMG, url: urlIMG});
			};
			//cette méthode effectue le remplacement de l'image initiale
			this.load = function() {
				for (var i = 0; i < this.arrayPostLoad.length; i++) {
					this.arrayPostLoad[i].elt.src = this.arrayPostLoad[i].url;
				}
			};
		};

		EASY.fx = {
			/**
			 * Cette fonction permet d'animer un texte avec 3 petits
			 * point à la fin de manière répétitive.<br>
			 * <br>
			 * ex : "En cours", puis "En cours.", puis "En cours..",
			 * puis "En cours...", puis on retourne à la valeur initiale.
			 *
			 * @param {!(string|Element)} element element DOM (ou son id) dont le texte doit varier.
			 * @param {!string} property le nom de la propriété à changer sur l'élément donné ('innerHTML' par ex ; 'value' pour un 'input').
			 * @param {string=} textPrefix le texte à utiliser (avant les 3 petits points ; optionnel).
			 */
			dot3: function(element, property, textPrefix) {
				//LOG.info('ev.fx.dot3> '+element);
				// On accepte soit un nom d'élément soit un objet élément
				element = domElement(element);
				//LOG.info('ev.fx.dot3> '+element);
				// on définit l'enchainement de tâches que si l'élément est correct
				if (!element) { return; }
				// si la méthode #stopDot3() existe sur l'élément c'est que le process est déjà lancé
				if (typeof element.stopDot3 == TYPE_FUNCTION) {
					// ...donc on appelle la méthode, le process va se stopper et le nettoyage sera fait
					element.stopDot3();
				}
				// sinon, si l'objet de travail de dot3 est là c'est que dot3 est en cours de mise en place
				else if (element.$ev$fx$dot3) {
					// ...donc on sort
					return;
				}
				// Création d'une propriété sur l'élément pour la gestion du processus et son arrêt
				var dot3Object = (element.$ev$fx$dot3 = {}),
						// Variable qui va prendre les valeurs de '' '.' '..' et '...' pendant le processus
						textSuffix = '';
				// si la propriété n'est pas définie on choisi 'innerHTML'
				property = property || 'innerHTML';
				// si le texte n'est pas défini, on choisi celui qu'il y a au départ
				if (textPrefix === UNDEFINED) {
					textPrefix = element[property];
				}
				/**
				 * Fonction de modification de l'élément donné.
				 *
				 * @param {string} txt text à afficher sur l'élement.
				 */
				function set(txt) {
					//LOG.debug('ev.fx.dot3> set> -> "'+txt+'"');
					element[property] = txt;
				}

				/**
				 * Fonction qui gère la succession des tâches de modification
				 * du texte de l'élément donné.
				 */
				function dot() {
					//LOG.warn('ev.fx.dot3> dot> setting ('+textPrefix+textSuffix+')...');
					// si la propriété 'stop' est définie non-nulle c'est que la fonction stop() a été appelée
					if (!dot3Object.stop) {
						//LOG.warn('ev.fx.dot3> dot> not stopped => continue...');
						// sinon, on affiche la séquense de texte courante...
						set(textPrefix + textSuffix);
						//LOG.warn('ev.fx.dot3> dot> text printed ('+textPrefix+textSuffix+') => preparing next...');
						// s'il y a déjà 3 points, on enlève tout, sinon on rajoute un point
						textSuffix = textSuffix.length > 2 ? '' : textSuffix + '.';
						//LOG.warn('ev.fx.dot3> dot> next text prepared ('+textPrefix+textSuffix+') => scheduling...');
						dot3Object.to = delay(dot, 250);
						//LOG.warn('ev.fx.dot3> dot> next text scheduled ('+textPrefix+textSuffix+')');
					}
				}
				/**
				 * Fonction d'arrêt de la séquense de 3 points.
				 * Elle interrompt l'enchainement précédemment démarré.<br>
				 * Elle affiche sur l'élément correspondant le texte donné
				 * (ou le texte donné au départ si aucun paramètre ici)
				 *
				 * @param {string} text texte à afficher à l'arrêt.
				 */
				function stop(text) {
					//LOG.warn('ev.fx.dot3> stop> with text "'+text+'"');
					if (text === UNDEFINED) {
						text = textPrefix;
					}
					// on fixe la prop 'stop' à 1 pour être sûr qu'aucune tâche ne sera relancée entre temps
					dot3Object.stop = 1;
					//LOG.warn('ev.fx.dot3> stop> stop -> 1');
					// et on coupe la prochaine (s'il y en a une programmé)
					WIN.clearTimeout(dot3Object.to);
					//LOG.warn('ev.fx.dot3> stop> timeout cleared');
					// on place le texte donné (ou le préfixe de départ si aucun texte donné)
					set(text);
					//LOG.warn('ev.fx.dot3> stop> text set ('+text+')');
					// nettoyage
					element.$ev$fx$dot3 = null;
					element.stopDot3 = null;
				}

				// stockage de la fonction d'arrêt dans l'élément DOM donné
				element.stopDot3 = stop;
				//LOG.info('ev.fx.dot3> starting dots...');
				// premier appel
				dot();
				//LOG.info('ev.fx.dot3> started.');
			}
		};

		/**
		 * Fonction de validation automatique des champs lieux donnés.<br>
		 * <b>NB :</b> la validation est <b>asynchrone</b>!
		 *
		 * @param {!(Element|string)} eltText élément texte à utiliser pour valider le lieu.
		 * @param {!(Element|string)} eltData élément data caché qui doit être rempli (en même temps que le champ texte après la validation).
		 * @param {!string} moteur code segment du moteur (optionnel ; par défaut : 'MEV').
		 * @return {boolean} <code>true</code> si le PropositionManager est dispo, sinon <code>false</code>.
		 */
		function autoValidLieu(eltText, eltData, moteur) {
			eltText = domElement(eltText);
			eltData = domElement(eltData);
			if (EASY.me && EASY.me.PropositionManager) {
				if (eltText && eltData) {
					// Si tous les éléments sont là... On utilise le gestionnaire de propositions
					// On s'assure que le champ data est vide avant de commencer
					eltData.value = '';
					// Pour le remplir ensuite, on va valider le champ texte correspondant (avec le PropositionManager)
					(new EASY.me.PropositionManager.ValidationRequest({
						str: eltText.id,
						code: eltData.id,
						moteur: moteur
					})).callSend();
					//debugMsg('core#_autoValidLieu(): lancée pour ' + eltText.id + ' = ' + eltText.value + ' et ' + eltData.id + '!');
				}
				return TRUE;
			}
			return FALSE;
		}

		EASY.forms = {
			/**
			 * Rempli automatiquement les champs donnés par les valeurs
			 * trouvées dans le tableau de mappings.<br>
			 * Les valeurs choisies dans le tableau sont celles correspondant
			 * à la langue courante.<br>
			 * <b>NOTA :</b> sur l'élément texte, un attribut '$$evAutoFilled' est
			 * fixé à <code>true</code> pour indiquer aux gestionnaires de
			 * complétion que le champ texte a été rempli automatiquement.
			 * Ceci évite un affichage des propositions d'aide à la saisie
			 * lorsqu'il s'agit d'un pré-remplissage.
			 *
			 * @param {!(string|Element)} eltLieu element (ou son id) texte du lieu à remplir.
			 * @param {!(string|Element)} eltLieuHidden element (ou son id) hidden du lieu à remplir.
			 * @param {!Array.<Object>} mappings tableau des mappings à utiliser (par langues).
			 * @param {string=} autoValidMoteur nom du moteur pour valider les champs remplis automatiquement (optionnel ; par défaut, pas de validation auto).
			 */
			autoFillLieuFromUrl: function(eltLieu, eltLieuHidden, mappings, autoValidMoteur) {
				eltLieu = domElement(eltLieu);
				eltLieuHidden = domElement(eltLieuHidden);
				// Calcul du nombre de mappings à traiter
				var n = mappings && mappings.length || 0;

				//infoMsg(['autoFillLieuFromUrl(): entree -',
				//    'eltLieu='+(eltLieu? eltLieu.id+','+eltLieu.value: 'null'),
				//    '; eltHidden='+(eltLieuHidden? eltLieuHidden.id+','+eltLieuHidden.value: 'null'),
				//    '; mappings='+n]);

				// affectation des identifiants de champs à remplir à tous les mappings
				if (!autoValidMoteur) {
					// on ne rempli le 2e champ que si la validation automatique n'est pas demandée
					// si elle est demandée, cela ne sert à rien car il serait écrasé
					while (n) {
						--n;
						mappings[n].id = eltLieu;
						mappings[n].id2 = eltLieuHidden;
					}
				} else {
					while (n) {
						--n;
						mappings[n].id = eltLieu;
					}
				}

				// exécution de tous les remplissages
				WIN.transfertLangURLToElement(mappings);

				if (eltLieu) {
					eltLieu.$$evAutoFilled = TRUE;
				}

				// Validation des champs (si c'est demandé en paramètre)
				if (autoValidMoteur) {
					if (!autoValidLieu(eltLieu, eltLieuHidden, autoValidMoteur) && eltLieuHidden) {
						// Si le système de validation n'est pas disponible (ancien moteur),
						// on met le contenu du champ texte dans le champ data
						eltLieuHidden.value = eltLieu.value;
					}
				}

				//infoMsg(['autoFillLieuFromUrl(): sortie -',
				//    'eltLieu='+(eltLieu? eltLieu.id+','+eltLieu.value: 'null'),
				//    '; eltHidden='+(eltLieuHidden? eltLieuHidden.id+','+eltLieuHidden.value: 'null')]);
			},

			util: {
				/**
				 * Fixe une classe 'onError' au champ de formulaire donné.
				 * @param {!Element} f élément correspondant à un champ de formulaire.
				 * @param {string=} errCls nom de la classe d'erreur à utiliser (optionnel ; par défaut 'onError').
				 */
				setFieldError: function(f, errCls) {
					addClass(f, errCls || 'onError');
				},

				/**
				 * Supprime la classe 'onError' du champ de formulaire donné.
				 * @param {!Element} f élément correspondant à un champ de formulaire.
				 * @param {string=} errCls nom de la classe d'erreur à utiliser (optionnel ; par défaut 'onError').
				 */
				resetFieldError: function(f, errCls) {
					removeClass(f, errCls || 'onError');
				},

				/**
				 * capTextField : Supprime les espaces multiples du texte
				 * et coupe le restant après 'limit' caractères.<br>
				 * NOTA: si on ne précise pas la limite ou si on choisi 0,
				 * la valeur utilisée sera 30.
				 *
				 * @param {!Element} f Champ de texte formulaire.
				 * @param {number=} limit Nombre de caractères acceptés [optionnel ; par défaut 30].
				 */
				capTextField: function(f, limit) {
					limit = limit || 30;
					var val = f && f.value;
					if (val) {
						val = val.replace(REGEXP_SPACE, ' ');
						if (val.length > limit) {
							val = val.substring(0, limit);
						}
						f.value = val;
					}
				}
			}
		};

		LOG.debug('tools ok');
	}()); // Fin de ev.tools - Exécution de tools
}()); // Fin de ev.core - Exécution globale
