function noHttps(url) { 
if (url.protocol === 'https:') { 
    return null
} 

return { 
    code: 'NO_HTTPS',
    source: 'heuristics', 
    weight: 15,
    message: 'O Site não usa HTTPS, conexão sem criptografia.'
}; 
} 

module.exports = noHttps;