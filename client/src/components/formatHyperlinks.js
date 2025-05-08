// convert markdown to html link
export function formatHyperlinks(text) {
    if (!text) return '';
    
    // figure out this regex then delete this
    return text.replace(
        /\[([^\]]+)]\(([^)]+)\)/g, 
        '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );
}

// for post preview
export function formatHyperlinkText(text) {
    if (!text) return '';
    // replace [text](url) with just the text but styled differently
    return text.replace(/\[([^\]]+)]\(([^)]+)\)/g, (match, linkText) => {
        return linkText;
    });
  }


  
// render
export function renderWithHyperlinks(text) {
    if (!text) return '';
    
    const parts = [];
    let lastIndex = 0;
    let match;
    
    // regex
    const linkRegex = /\[([^\]]+)]\(([^)]+)\)/g;
    
    while ((match = linkRegex.exec(text)) !== null) {
        if (match.index > lastIndex) {
            parts.push(text.substring(lastIndex, match.index));
        }

        const [fullMatch, linkText, linkUrl] = match;
        parts.push(
            <a 
                key={match.index} 
                href={linkUrl} 
                target="_blank" 
                rel="noopener noreferrer"
            >
                {linkText}
            </a>
        );
      
        lastIndex = match.index + fullMatch.length;
    }

    if (lastIndex < text.length) {
        parts.push(text.substring(lastIndex));
    }
    
    return parts;
}