export function formatTimestamp(postedDate){
    const now = new Date();
    const diffInSeconds = Math.floor((now - postedDate) / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const diffInMonths = Math.floor(diffInDays / 30);
    const diffInYears = Math.floor(diffInDays / 365);
  
    if(diffInSeconds < 60){
      return `${diffInSeconds} second(s) ago`;
    } 
    else if(diffInMinutes < 60){
      return `${diffInMinutes} minute(s) ago`;
    } 
    else if(diffInHours < 24){
      return `${diffInHours} hour(s) ago`;
    } 
    else if(diffInDays < 30){
      return `${diffInDays} day(s) ago`;
    } 
    else if(diffInMonths < 12){
      return `${diffInMonths} month(s) ago`;
    } 
    else{
      return `${diffInYears} year(s) ago`;
    }
  }
  