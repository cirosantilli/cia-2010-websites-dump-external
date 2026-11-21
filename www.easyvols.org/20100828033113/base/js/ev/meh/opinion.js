(function(){
	// Si les namespaces/classes nécessaires ne sont pas chargées : exception
	if(!window.ev){throw new Error("Le namespace 'ev' doit exister");}
	if(!ev.rjs){throw new Error("Le namespace 'ev.rjs' doit exister");}
	// On s'assure que le namespace ev.meh existe
	if(!ev.meh){ ev.meh={}; }
	//Si la classe ev.meh.Opinion est définie on sort
	if(ev.meh.Opinion){return;}

	/**
	 * Objet opinion : permet de stocker les données concernant une opinion  
	 */
	ev.meh.Opinion=function(){
	  	this.titre;
		this.commentaire;
		this.dateCreation;
		this.dateSejour; 
		this.user;
		this.noteMoyenne; 
		this.type;
		
		this.getTitre=function(){
			return this.titre;
		}
		this.getCommentaire=function(){
			return this.commentaire;
		}
		this.getDateCreation=function(){
			return this.dateCreation;
		}
		this.getDateSejour=function(){
			return this.dateSejour;
		}
		this.getUser=function(){
			return this.user;
		}
		this.getNoteMoyenne=function(){
			return this.noteMoyenne;
		}
		this.getType=function(){
			return this.type;
		}
	}

})();

