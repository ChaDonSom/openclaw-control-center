const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

class MemoryEngine {
    constructor() {
        this.memoryDir = '/Users/chasesomero/clawd/memory';
        this.index = new Map();
        this.vectors = new Map();
    }

    // Initialize memory engine
    async init() {
        try {
            await fs.access(this.memoryDir);
            await this.buildIndex();
            console.log('Memory engine initialized');
        } catch (error) {
            console.log('Memory directory not found, using demo data');
        }
    }

    // Build search index
    async buildIndex() {
        try {
            const files = await fs.readdir(this.memoryDir);
            
            for (const file of files) {
                if (file.endsWith('.md')) {
                    const filePath = path.join(this.memoryDir, file);
                    const content = await fs.readFile(filePath, 'utf8');
                    const stats = await fs.stat(filePath);
                    
                    // Split content into chunks
                    const chunks = this.chunkContent(content);
                    
                    // Create simple vectors (hash-based for now, could use real embeddings)
                    const vectors = chunks.map(chunk => ({
                        text: chunk,
                        vector: this.createSimpleVector(chunk),
                        file,
                        timestamp: stats.mtime.getTime()
                    }));
                    
                    this.vectors.set(file, vectors);
                    this.index.set(file, {
                        file,
                        content,
                        size: content.length,
                        lastModified: stats.mtime.getTime(),
                        chunks: chunks.length
                    });
                }
            }
            
            console.log(`Indexed ${this.index.size} memory files`);
        } catch (error) {
            console.error('Error building index:', error.message);
        }
    }

    // Split content into meaningful chunks
    chunkContent(content, chunkSize = 300) {
        const sentences = content.split(/[.!?]+/);
        const chunks = [];
        let currentChunk = '';
        
        for (const sentence of sentences) {
            if (currentChunk.length + sentence.length > chunkSize && currentChunk) {
                chunks.push(currentChunk.trim());
                currentChunk = sentence;
            } else {
                currentChunk += (currentChunk ? '. ' : '') + sentence;
            }
        }
        
        if (currentChunk.trim()) {
            chunks.push(currentChunk.trim());
        }
        
        return chunks.filter(chunk => chunk.length > 10);
    }

    // Create simple vector from text (for demo - in production, use real embeddings)
    createSimpleVector(text) {
        const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 2);
        const vector = new Array(128).fill(0);
        
        // Simple word-based vectorization
        words.forEach(word => {
            const hash = this.simpleHash(word) % 128;
            vector[hash] += 1;
        });
        
        // Normalize
        const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
        return vector.map(val => magnitude > 0 ? val / magnitude : 0);
    }

    // Simple hash function
    simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash);
    }

    // Vector similarity search
    async search(query, limit = 10) {
        const queryVector = this.createSimpleVector(query);
        const results = [];
        
        // Search through all vectors
        for (const [file, vectors] of this.vectors) {
            for (const vectorData of vectors) {
                const similarity = this.cosineSimilarity(queryVector, vectorData.vector);
                
                if (similarity > 0.1) { // Threshold for relevance
                    results.push({
                        file,
                        text: vectorData.text,
                        score: similarity,
                        timestamp: vectorData.timestamp,
                        context: this.extractContext(vectorData.text, query)
                    });
                }
            }
        }
        
        // Sort by relevance and deduplicate
        return results
            .sort((a, b) => b.score - a.score)
            .filter((item, index, arr) => 
                arr.findIndex(i => i.file === item.file && i.text === item.text) === index
            )
            .slice(0, limit);
    }

    // Cosine similarity
    cosineSimilarity(vec1, vec2) {
        let dotProduct = 0;
        let norm1 = 0;
        let norm2 = 0;
        
        for (let i = 0; i < vec1.length; i++) {
            dotProduct += vec1[i] * vec2[i];
            norm1 += vec1[i] * vec1[i];
            norm2 += vec2[i] * vec2[i];
        }
        
        norm1 = Math.sqrt(norm1);
        norm2 = Math.sqrt(norm2);
        
        return norm1 && norm2 ? dotProduct / (norm1 * norm2) : 0;
    }

    // Extract context around query
    extractContext(text, query, radius = 50) {
        const index = text.toLowerCase().indexOf(query.toLowerCase());
        if (index === -1) return text;
        
        const start = Math.max(0, index - radius);
        const end = Math.min(text.length, index + query.length + radius);
        
        let context = text.substring(start, end);
        if (start > 0) context = '...' + context;
        if (end < text.length) context = context + '...';
        
        return context;
    }

    // Get memory index for browsing
    async getMemoryIndex() {
        const index = [];
        
        for (const [file, data] of this.index) {
            // Extract preview/metadata
            const preview = data.content.substring(0, 200);
            const lines = data.content.split('\n').slice(0, 5);
            
            index.push({
                file,
                preview,
                lines,
                size: data.size,
                lastModified: data.lastModified,
                chunks: data.chunks,
                tags: this.extractTags(data.content)
            });
        }
        
        return index.sort((a, b) => b.lastModified - a.lastModified);
    }

    // Extract tags from content
    extractTags(content) {
        const tags = new Set();
        
        // Look for common patterns
        const patterns = [
            /#(\w+)/g,  // Hashtags
            /@(\w+)/g,  // Mentions
            /\b(TODO|FIXME|NOTE|DECISION|PROJECT|MEETING)\b/gi,  // Keywords
        ];
        
        patterns.forEach(pattern => {
            const matches = content.match(pattern);
            if (matches) matches.forEach(match => tags.add(match.toLowerCase()));
        });
        
        return Array.from(tags);
    }

    // Get file content
    async getFile(file) {
        const data = this.index.get(file);
        if (!data) return null;
        
        return {
            file,
            content: data.content,
            lastModified: data.lastModified,
            size: data.size
        };
    }
}

module.exports = MemoryEngine;