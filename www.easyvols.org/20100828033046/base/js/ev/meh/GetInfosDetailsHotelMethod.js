(function(){
	// Si les namespaces/classes nécessaires ne sont pas chargées : exception
	if(!window.ev){throw new Error("Le namespace 'ev' doit exister");}
	if(!ev.rjs){throw new Error("Le namespace 'ev.rjs' doit exister");}
	// On s'assure que le namespace ev.meh existe
	if(!ev.meh){ ev.meh={}; }
	//Si la classe ev.meh.GetInfosDetailsHotelMethod est définie on sort
	if(ev.meh.GetInfosDetailsHotelMethod){return;}
	
	/**
	 * Constructeur de la classe GetInfosDetailsHotelMethod.
	 * Il construit une instance de GetInfosDetailsHotelMethod 
	 * à partir des paramètres donnés.
	 * 
	 * @param {Object} _url
	 * @param {Object} _index
	 * @param {Object} _hotel
	 * @param {Object} _numOnglet
	 */
	ev.meh.GetInfosDetailsHotelMethod=function(_url, _index, _hotel, _numOnglet) {
		
		/**
		 * Extraction des donnees de la reponse des InfosDetailsHotel
		 */

		function callback(r){
			if (!r) {
				ev.log.warn('ev.meh.GetInfosDetailsHotelMethod > onRJSEvent(' + !!_e + ')> NO results : ' + r);
				return;
			}
			//recupération de l'hotel
			var h=r.hotel;
			if (!h) {
				ev.log.warn('ev.meh.GetInfosDetailsHotelMethod > onRJSEvent(' + !!_e + ')> hotel NOT Good : ' + h);
			}
			else {
				//description
				if (h.description != null) {
					_hotel.description = h.description;
				}
	
				//notes easyExpert
				_hotel.noteEEEmplacement = h.noteEEEmplacement;
				_hotel.noteEEHebergement = h.noteEEHebergement;
				_hotel.noteEEPlage = h.noteEEPlage;
				_hotel.noteEERestauration = h.noteEERestauration;
	
				//notes easyOpinions
				_hotel.noteEOPInfrastructure = h.noteEOPInfrastructure;
				_hotel.noteEOPLogement = h.noteEOPLogement;
				_hotel.noteEOPRestauration = h.noteEOPRestauration;
				_hotel.noteEOPSituation = h.noteEOPSituation;
				_hotel.noteEOPSports = h.noteEOPSports;
				_hotel.noteEOPAnimation = h.noteEOPAnimation;
				_hotel.noteEOPPrix = h.noteEOPPrix;
		
				//nb opinions
				_hotel.nbNotesEOP = h.nbNotesEOP;
			}

			//on recupere l'ensemble des photos de l'hotel
			var listePhotos=r.photos;
			if (!listePhotos||listePhotos.constructor!==Array){
				ev.log.warn('ev.meh.GetInfosDetailsHotelMethod > onRJSEvent('+!!_e+')> Liste photos hotel NOT Good : '+listePhotos);
			}else{
				for (var iPhoto=0; iPhoto<listePhotos.length; iPhoto++) {// Parcourir la liste des photos de l'hotel
					_hotel.listePhotos.push(listePhotos[iPhoto].url);
				}
			}
				
//			//on recupere l'ensemble des opinions de l'hotel
//			var listeOpinions=r.opinions;
//			if (!listeOpinions||listeOpinions.constructor!==Array){
//				ev.log.warn('ev.meh.GetInfosDetailsHotelMethod > onRJSEvent('+!!_e+')> Liste Opinions hotel NOT Good : '+listeOpinions);
//				//return;
//			}else{
//				for (var iOpinion=0; iOpinion<listeOpinions.length; iOpinion++) {// Parcourir la liste des opinions de l'hotel
//						opinion = new ev.meh.Opinion();
//						opinion.titre = listeOpinions[iOpinion].titre;
//						opinion.commentaire = listeOpinions[iOpinion].commentaire;
//						opinion.dateCreation = listeOpinions[iOpinion].dateCreation;
//						opinion.dateSejour = listeOpinions[iOpinion].dateSejour;
//						opinion.user = listeOpinions[iOpinion].user;
//						opinion.noteMoyenne = listeOpinions[iOpinion].noteMoyenne;
//						opinion.type = listeOpinions[iOpinion].type;
//						
//						_hotel.listeOpinions.push(opinion);
//				}
//			}
	
			//Initialise les opinions actuellement affichees
//			_hotel.initOpinionsAffichees();
			
			//on affiche les informations de l'hotel sur la page
			ev.meh.ConstructHtmlCode().printHtmlCode_HotelDetail(_hotel, (_index+1));
	
			//on affiche les informations sur la page
			display.openDetailsHotel(_index+1, _numOnglet);
		};
		
		ev.requestManager.invokeEra(ev.meh.Context().getRjsLocator(), _url, callback);		
	};
	
	ev.log.info("ev/meh/timelineInfosDetailsHotel.js ok");

})();