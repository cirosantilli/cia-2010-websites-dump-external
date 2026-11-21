(function(){
	// Si les namespaces/classes nécessaires ne sont pas chargées : exception
	if(!window.ev){throw new Error("Le namespace 'ev' doit exister");}
	if(!ev.rjs){throw new Error("Le namespace 'ev.rjs' doit exister");}
	// On s'assure que le namespace ev.meh existe
	if(!ev.meh){ ev.meh={}; }
	//Si la classe ev.meh.LauncherMethod est définie on sort
	if(ev.meh.LauncherMethod){return;}

	/**
	 * Constructeur de la classe LauncherMethod.
	 * Il construit une instance de LauncherMethod
	 * à partir des paramètres donnés.
	 *
	 * @param {Object} _url : url d'une page capable d'enregistrer les critères en session
	 * @param {Function} _doAfter : méthode à exécuter une fois que la requête est terminée
	 */
	ev.meh.LauncherMethod=function(_url, _doAfterRetrieve){
	
		function callback(){
			if (typeof(_doAfterRetrieve) === 'function') {
				_doAfterRetrieve();
			}
		}
		ev.requestManager.invokeEra(ev.meh.Context().getRjsLocator(), _url, callback);
	}
	
	ev.log.info("ev/meh/LauncherMethod.js ok");

})();