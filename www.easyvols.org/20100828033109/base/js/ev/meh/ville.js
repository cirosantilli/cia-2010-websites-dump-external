(function(){
	// Si les namespaces/classes nécessaires ne sont pas chargées : exception
	if(!window.ev){throw new Error("Le namespace 'ev' doit exister");}
	if(!ev.rjs){throw new Error("Le namespace 'ev.rjs' doit exister");}
	// On s'assure que le namespace ev.meh existe
	if(!ev.meh){ ev.meh={}; }
	//Si la classe ev.meh.Ville est définie on sort
	if(ev.meh.Ville){return;}

	/**
	 * objet ville : correspond à la ville dans laquelle on souhaite trouver des hotels 
	 * permet de maintenir une liste de POI ainsi qu'un POI de reference (ce POI de reference 
	 * pourra servir de point de reference lors du calcul des distances)
	 */
	ev.meh.Ville=function(){

		/**
		 * liste contenant des objet Category
		 */
		this.listeCategories = new Array();
		
		/**
		 * Centre Ville
		 */
		this.centreVille = null;
		
		this.nomVille = "";
		this.nomPays = "";
		this.idPays = 0;
		this.eexpValid = false;
		
		/**
		 * POI Reference
		 */
		this.poiReference = null;
		
		this.getNomPays = function(){
			return this.nomPays.toLowerCase();// on met la chaine en minuscule pour utiliser le nom dans les les url (utilisé pour liens dans le bloc Easy Expert)
		}
		
		this.setNomPays = function(_nomPays){
			this.nomPays = _nomPays;
		}
		
		this.getIdPays = function(){
			return this.idPays;
		}
		
		this.setIdPays = function(_idPays){
			this.idPays = _idPays;
		}
		
		this.getEexpValid = function(){
			return this.eexpValid;
		}
		
		this.setEexpValid = function(_eexpValid){
			this.eexpValid = _eexpValid;
		}
		
		this.getNomVille = function(){
			return this.nomVille.toLowerCase();// on met la chaine en minuscule pour utiliser le nom dans les les url (utilisé pour liens dans le bloc Easy Expert)
		}
		
		this.setNomVille = function(_nomVille){
			this.nomVille = _nomVille;
		}

		/**
		 * Cette fonction permet d'afficher les POI de la vile 
		 */
		this.print = function() {
			ev.meh.ConstructHtmlCode().printHtmlCode_ListePOI("ev_listePOI", this.listeCategories);
		}
		
		/**
		 * Cette fonction permet de mettre à jour le texte du bloc EEXP 
		 */
		this.printEexp = function() {		
			if(this.eexpValid=="true"){
				ev.meh.ConstructHtmlCode().printHtmlCode_Eexp("ev_eexp", this);
				document.getElementById("ev_eexp").style.display="block";		
			}
		}
		
		
		
		/**
		 * Cette fonction permet de mettre à jour le texte au dessus de la map (concernant le POI de Ref) 
		 */
		this.printPOI = function() {		
			ev.meh.ConstructHtmlCode().printHtmlCode_PoiReference("ev_poiReference", this.poiReference);
		}
		
		/**
		 * Cette fonction permet d'afficher les POI dans le detail hotel
		 */
		this.printDetailsHotel = function(hotel, _indexHotel) {
			if (typeof(hotel.longitude) != "undefined" && typeof(hotel.latitude) != "undefined" &&
					hotel.longitude != 0.0 &&
					hotel.latitude != 0.0 &&
					hotel.longitude != "Infinity" &&
					hotel.latitude != "Infinity") {//dans ce cas on a filtré un cellule avec des elements dont la distance est inconue       		
				this.calculDistance(hotel);
			}
			ev.meh.ConstructHtmlCode().printHtmlCode_ListePOIDetailHotel(display.prefixeHS+"ev_poiDetailsHotel"+_indexHotel, this.listeCategories);
		}
		
		/**
		 * fonction permettant de cacluler la distance entre les POI de la ville et l'hotel passé en param
		 */
		this.calculDistance = function(hotel) {
			for(var i=0; i<this.listeCategories.length; i++){
				var c = this.listeCategories[i];
				for(var j=0; j<c.listePOI.length; j++){
					var p = c.listePOI[j];
					p.ditance=p.distanceFrom(hotel.latitude,hotel.longitude);
				}
			}
		}
	
	}

})();