(function(){
	// Si les namespaces/classes nécessaires ne sont pas chargées : exception
	if(!window.ev){throw new Error("Le namespace 'ev' doit exister");}
	if(!ev.rjs){throw new Error("Le namespace 'ev.rjs' doit exister");}
	// On s'assure que le namespace ev.meh existe
	if(!ev.meh){ ev.meh={}; }
	//Si la classe ev.meh.PricesInterval est définie on sort
	if(ev.meh.PricesInterval){return;}
	
	/**
	 * Object permettant de stocker une fourchette de prix
	 * un prix min et un prix max ainsi que le nombre de prix inclus dans cette fourchette
	 * 
	 * @param {Object} prixMin
	 * @param {Object} prixMax
	 */
	ev.meh.PricesInterval=function(prixMin, prixMax) {
		
		this.prixMin = prixMin;
		this.prixMax = prixMax;
		this.nbPrix = 1;
		this.filtered = false;
		
		/**
		 * Mise à jour de la valeur filtered
		 * @param {Object} filtered
		 */
		this.setFiltered = function(filtered) {
			this.filtered = filtered;
		}
		
		/**
		 * Inverser la valeur du selected
		 */
		this.switchFiltered = function() {
			this.filtered = !this.filtered;
		}
	
		/**
		 * Permet de recuperer le plus petit prix de l'interval
		 */
		this.getPrixMin=function(){
			return Math.round(this.prixMin);
		}
	
		/**
		 * Permet de recuperer le plus grand prix de l'interval
		 */
		this.getPrixMax=function(){
			return Math.round(this.prixMax);
		}
	
		/**
		 * Permet de recuperer le nombre de prix de l'interval
		 */
		this.getNbPrix=function(){
			return this.nbPrix;
		}
	}

})();
