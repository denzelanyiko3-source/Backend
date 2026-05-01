const express = require('express');
const app = express();
const PORT = 3500;
class ApiError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
    }
}

const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

// Middleware to parse JSON bodies
app.use(express.json());

const logger = (req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
};

app.use(logger);

const addRequestTime = (req, res, next) => {
    req.requestTime = new Date().toISOString();
    next();
};

app.use(addRequestTime);

const requireAuth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if(!authHeader) {
        return res.status(401).json({ error: 'No authorization header' });
    }
 next();
};

const validatePost = (req, res, next) => {
    const { title, content, author } = req.body;
    const errors = [];
    
    if (!title || title.length < 3) {
        errors.push('Title must be at least 3 characters');
    }
    
    if (!content || content.length < 10) {
        errors.push('Content must be at least 10 characters');
    }
    
    if (!author) {
        errors.push('Author is required');
    }
    
    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }
    
    next();
};



let posts = [
    { 
        id: 1,
        title: "Getting Started with Node.js",
        content: "Node.js is a JavaScript runtime built on Chrome\'s V8 engine. It allows you to run JavaScript on the server side.",
        author: "John Doe",
        createdAt: "2026-01-15T10:00:00Z",
        likes: 10
        },

    {
        id: 2,
        title: "Express.js Fundamentals",
        content: "Express.js is a web application framework for Node.js. It provides a robust set of features for building web applications and APIs.",
        author: "Jane Smith",
        createdAt: "2026-01-16T14:30:00Z",
        likes: 15
    }
];

let nextId = 3;

app.get('/api/posts', (req, res) => {
    const { author, sort } = req.query;

    let result = [...posts];

    if (author) {
        result = result.filter(post => 
            post.author.toLowerCase().includes(author.toLowerCase())
        );
    }

    if (sort === 'newest') {
        result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sort === 'popular') {
        result.sort((a, b) => b.likes - a.likes);
    }

    res.json(result);
});

app.get('/api/posts/:id', (req, res, next) => {
    const id = parseInt(req.params.id);
    const post = posts.find(p => p.id === id);

    if (!post) {
        return next(new ApiError('Post not found', 404));
    }

    res.json(post);
});

app.post('/api/posts', validatePost, (req, res) => {
    const { title, content, author } = req.body;

        const newPost = {
        id: nextId++,
        title,
        content,
        author,
        createdAt: new Date().toISOString(),
        likes: 0
    };

    posts.push(newPost);
    res.status(201).json(newPost);
});

app.put('/api/posts/:id', (req, res, next) => {
    const id = parseInt(req.params.id);
    const postIndex = posts.findIndex(p => p.id === id);
    if (postIndex === -1) {
        return next(new ApiError('Post not found', 404));
    }

    const { title, content, author } = req.body;

    posts[postIndex] = {
        ...posts[postIndex],
        title: title ?? posts[postIndex].title,
        content: content ?? posts[postIndex].content,
        author: author ?? posts[postIndex].author,
       updatedAt: new Date().toISOString()
    };

    res.json(posts[postIndex]);
});

app.delete('/api/posts/:id', (req, res, next) => {
    const id = parseInt(req.params.id);
    const postIndex = posts.findIndex(p => p.id === id);
    if (postIndex === -1) {
        return next(new ApiError('Post not found', 404));
    }
    posts.splice(postIndex, 1);
    res.status(204).send();
});

app.patch('/api/posts/:id/like', (req, res, next) => {
    const id = parseInt(req.params.id);
    const post = posts.find(p => p.id === id);

    if (!post) {
        return next(new ApiError('Post not found', 404));

    }

    post.likes++;
    res.json(post);
});


// Additional routes for demonstration
// Home route
app.get('/', (req, res) => {
    res.send('Welcome to CommunityHub API');
});

// About route
app.get('/about', (req, res) => {
    res.send('CommunityHub - A community platform');
});

//API Health Check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: req.requestTime });
});

app.get('/api/protected', requireAuth, (req, res) => {
    res.json({ message: 'This is a protected data' });
});


app.get('/text', (req, res) => {
    res.send('Plain text response');
});

app.get('/json', (req, res) => {
    res.json({ message: 'This is a JSON response', success: true });
});

app.get('/error', (req, res) => {
    res.status(400).json({ error: 'Bad Request' });
});

app.get('/old-page', (req, res) => {
    res.redirect('/new-page'); // Redirect to the home route
});

app.get('/new-page', (req, res) => {
    res.send('This is the new page');
});

app.get('/users/:id', (req, res) => {
    const userId = req.params.id;
    res.json({ message: `Getting user ${userId}` });

});

app.get('/posts/:postId/comments/:commentId', (req, res) => {
    const { postId, commentId } =req.params;
    res.json({ postId, commentId});

});

// /search?q=hello&limit=5&page=2
app.get('/search', (req, res) => {
    const {q, limit = 10, page = 1} = req.query;

    res.json({ 
        query: q,
        limit: parseInt(limit),
        page: parseInt(page)
     });
    });



app.get('/posts', (req, res) => {
    const { category, sort = 'newest' } = req.query;

    res.json({
        message: 'Getting posts',
        filters: { category, sort }
    });
});

app.get('/api/test-error', asyncHandler(async (req, res) => {
    throw new ApiError('Something broke', 500);
}));


// 404 handler (Put at the end)
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found'});
});

app.use((err, req, res, next) => {
    console.error(err.stack);

    const statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        error: err.message || 'Internal Server Error'
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
