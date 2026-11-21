(function(){
	// Si les namespaces/classes nécessaires ne sont pas chargées : exception
	if(!window.ev){throw new Error("Le namespace 'ev' doit exister");}
	if(!ev.rjs){throw new Error("Le namespace 'ev.rjs' doit exister");}
	// On s'assure que le namespace ev.meh existe
	if(!ev.meh){ ev.meh={}; }
	//Si la classe DistancesInterval est définie on sort
	if(ev.meh.DistancesInterval){return;}

	/**
	 * Objet permettant de stocker un intervalle de distance (distance min et max)
	 * 
	 * @param {Object} distMin
	 * @param {Object} distMax
	 */
	ev.meh.DistancesInterval=function(distMin, distMax){
		this.distMin = distMin;
		this.distMax = distMax;	
	}

	/**
	 * Return un objet de classe DistancesInterval correspondant à l'index passé en argument
	 * @param {Object} index
	 */
	ev.meh.DistancesInterval.prototype=function(index) {
		var intervalIndex = parseInt(index);
		
		if (intervalIndex == 1) {
			return new ev.meh.DistancesInterval(0, 1);
		} else if(intervalIndex == 2) {
			return new ev.meh.DistancesInterval(1, 5);
		} else if(intervalIndex == 3) {
			return new ev.meh.DistancesInterval(5, 10);
		} else if(intervalIndex == 4) {
			return new Dev.meh.istancesInterval(10, Number.MAX_VALUE);
		} else {
			return new ev.meh.DistancesInterval(0, Number.MAX_VALUE);
		}
	}

})();