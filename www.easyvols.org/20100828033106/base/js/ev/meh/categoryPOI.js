(function(){
	// Si les namespaces/classes nécessaires ne sont pas chargées : exception
	if(!window.ev){throw new Error("Le namespace 'ev' doit exister");}
	if(!ev.rjs){throw new Error("Le namespace 'ev.rjs' doit exister");}
	// On s'assure que le namespace ev.meh existe
	if(!ev.meh){ ev.meh={}; }
	//Si la classe categoryPOI est définie on sort
	if(ev.meh.Category){return;}
		
	/**
	 * Objet Category : permet de stocker les donnees concernant une categorie 
	 * il contient une liste de POI
	 * 
	 */
	ev.meh.Category=function(){
	  	this.id; //id de la categorie
	  	this.nom;
	  	this.listePOI = new Array(); //liste des POI pour la categorie
	  
	  	this.getId=function(){
			return this.id;
		};
		
		this.setId=function(_id){
			this.id=_id;
		};
	
		this.getNom=function(){
			return this.nom;
		};
		
		this.setNom=function(_nom){
			this.nom=_nom;
		};
		
		/**
		 * Permet de connaitre le nombre de POI de la categorie.
		 *
		 * @return un entier positif (0 si aucun POI)
		 */
		this.getNbPoi = function(){
			return this.listePOI.length;
		};
		
		/**
		 * Permet de retrouver un POI dans la liste de POI de la categorie.
		 *
		 * @param {Object} _idPoi : identifiant numerique du POI recherché
		 * @return un POI de la categorie (ou null si non trouvé)
		 */
		this.findPoiById = function(_idPoi){
			// on parcourt la liste de POI pour recuperer celui que l'on recherche
			for(var i=0; i<this.listePOI.length; i++){
				if(this.listePOI[i].id==_idPoi){
					// on renvoie l'objet POI trouvé
					return this.listePOI[i];
				}
			}
			return null;
		};		
	}
	
	ev.meh.Category.prototype={
			
		/**
		 * Retourne tous les POI de la categorie.
		 */
		getPoiByCategory: function(_index){
			if(_index<this.listePOI.length)
				return this.listePOI[_index];
			return null;
		}
	}
	
})();