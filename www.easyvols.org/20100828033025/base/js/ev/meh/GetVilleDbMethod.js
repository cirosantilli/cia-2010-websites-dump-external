(function(){
	// Si les namespaces/classes nécessaires ne sont pas chargées : exception
	if(!window.ev){throw new Error("Le namespace 'ev' doit exister");}
	if(!ev.rjs){throw new Error("Le namespace 'ev.rjs' doit exister");}
	// On s'assure que le namespace ev.meh existe
	if(!ev.meh){ ev.meh={}; }
	//Si la classe ev.meh.GetVilleDbMethod est définie on sort
	if(ev.meh.GetVilleDbMethod){return;}
	
	/**
	 * Constructeur de la classe GetVilleDbMethod.
	 * Il construit une instance de GetVilleDbMethod 
	 * à partir des paramètres donnés.
	 *
	 * @param {String} _url : adresse de la page a appeler
	 * @param {Function} _doAfterRetreive : méthode à exécuter une fois que la requête est terminée
	 */
	ev.meh.GetVilleDbMethod=function(_url, _doAfterRetreive){

		function callback(r){
			if (r) {
				//recupération de la ville
				var v=r.ville;
				if (!v) {
					ev.log.warn('ev.meh.GetVilleDbMethod > onRJSEvent(' + !!_e + ')> ville NOT Good : ' + v);
				}
				else {
					var latitude = v.latitude;
					var longitude = v.longitude;
					var nomPOI = v.nomPOI;
					var nomVille = v.nomVille;
					var nomPays = v.nomPays;
					var idPays = v.idPays;
					var eexpValid = v.eexpValid;
					ville.setNomVille(nomVille);
					ville.setNomPays(nomPays);
					ville.setIdPays(idPays);
					ville.setEexpValid(eexpValid);
					
					//on cree un marqueur pour la ville sur la gmap
					if ((longitude && latitude) && (longitude != 0.0 || latitude != 0.0) && (longitude != "Infinity" && latitude != "Infinity")) {
						//ajout du centre ville en tant que centre ville (de la ville courante)
						var poiCentreVille = new ev.meh.POI(latitude, longitude, ev.meh.POI.Type.CENTREVILLE);
						poiCentreVille.setNom(nomPOI);
						ville.centreVille = poiCentreVille;
						//ajout du centre ville en tant que POI de reference
						var poiRef = new ev.meh.POI(latitude, longitude, ev.meh.POI.Type.POI);
						poiRef.setNom(nomPOI);
						ville.poiReference = poiRef;
					}
					
					//recupération des POI de la ville				
					var listPoi=r.poi;
					if (!listPoi||listPoi.constructor!==Array){
						ev.log.warn('ev.meh.GetVilleDbMethod > onRJSEvent('+!!_e+')> Liste de POIs NOT Good : '+listPoi);
						return;
					}
					for (var i = 0; i < listPoi.length; i++) {
						var p = listPoi[i];
						var nom = p.nom;
						var latitudePOI = p.latitude;
						var longitudePOI = p.longitude;
						var idCategoriePOI = p.idCat;
						var nomCategoriePOI = p.nomCat;
						var categoryExist = false;
						
						if ((longitudePOI && latitudePOI) && (longitudePOI != 0.0 || latitudePOI != 0.0) && (longitudePOI != "Infinity" && latitudePOI != "Infinity")) {
							categoryExist = false;
				  			//on vérifie si la categorie existe déjà dans la liste des categories de la ville
							if (ville.listeCategories != null && ville.listeCategories.length > 0) {	
								for (var j = 0; j < ville.listeCategories.length; j++) {// Parcourir la liste des categories de la ville
									var cat = ville.listeCategories[j];
									if (cat.getId() == idCategoriePOI) {
										//on ajoute le point à la liste des POI de la categorie correspondante
										var poi = new ev.meh.POI(latitudePOI, longitudePOI, ev.meh.POI.Type.POI);
										poi.setNom(nom);
										cat.listePOI.push(poi);
										categoryExist = true;
										break;
									}
								}
							}
							//on ajoute la categorie à la liste des categories de la ville si elle n'y est pas déjà
							if (categoryExist == false) { // categorie non trouvée dans la liste des categories de la ville
								var cat = new ev.meh.Category();
								cat.setId(idCategoriePOI);
								cat.setNom(nomCategoriePOI);
								ville.listeCategories.push(cat);
								//on ajoute le point à la liste des POI de la categorie correspondante
								var poi = new ev.meh.POI(latitudePOI, longitudePOI, ev.meh.POI.Type.POI);
								poi.setNom(nom);
								cat.listePOI.push(poi);
							}
						}
					}
					// si aucune erreur, on lance le callback s'il y en a un
					if(typeof(_doAfterRetreive)=='function'){ 
						_doAfterRetreive();
					}
				}
			}else{
				ev.log.warn('ev.meh.GetVilleDbMethod > onRJSEvent(' + !!_e + ')> NO results : ' + r);
			}
		}

		ev.requestManager.invokeEra(ev.meh.Context().getRjsLocator(), _url, callback);

	};
	ev.log.info("ev/meh/GetVilleDbMethod.js ok");
})();