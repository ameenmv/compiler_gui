// src/parser.js
import { TokenType } from './scanner.js';

export class TreeNode {
    constructor(name, value = null) {
        this.name = name;
        this.value = value;
        this.children = [];
    }

    addChild(childNode) {
        if (childNode) {
            this.children.push(childNode);
        }
    }
}

export class Parser {
    constructor(tokens) {
        this.tokens = tokens;
        this.position = 0;
        this.errors = [];
    }

    parse() {
        this.position = 0;
        this.errors = [];
        const root = this.Program();
        
        if (this.peek().type !== TokenType.EOF) {
            this.error(`Unexpected token '${this.peek().value}' after program end.`);
        }
        
        return {
            root,
            success: this.errors.length === 0,
            errors: this.errors
        };
    }

    peek() {
        if (this.position >= this.tokens.length) {
            return this.tokens[this.tokens.length - 1]; // return EOF token
        }
        return this.tokens[this.position];
    }

    advance() {
        const token = this.peek();
        if (token.type !== TokenType.EOF) {
            this.position++;
        }
        return token;
    }

    match(type, value = null) {
        const token = this.peek();
        if (token.type === type && (value === null || token.value === value || token.value.toUpperCase() === value.toUpperCase())) {
            return this.advance();
        }
        
        let expected = value ? `'${value}'` : type;
        this.error(`Expected ${expected} but found '${token.value}' at line ${token.line}, column ${token.column}.`);
        // We still return a dummy token to prevent crashing, though parse might fail completely.
        return { type: TokenType.UNKNOWN, value: 'error' };
    }

    error(msg) {
        this.errors.push(msg);
        throw new Error(msg); // Stop parsing on first error for simplicity, or we can try to recover.
    }

    // Program -> Stmt_list
    Program() {
        const node = new TreeNode("Program");
        try {
            node.addChild(this.Stmt_list());
        } catch (e) {
            // Error caught, stop parsing
        }
        return node;
    }

    // Stmt_list -> Stmt Stmt_list | ε
    Stmt_list() {
        const node = new TreeNode("Stmt_list");
        const token = this.peek();
        
        // FIRST(Stmt) = { id, IF, WHILE }
        if (token.type === TokenType.IDENTIFIER || 
            (token.type === TokenType.KEYWORD && (token.value.toUpperCase() === 'IF' || token.value.toUpperCase() === 'WHILE'))) {
            node.addChild(this.Stmt());
            node.addChild(this.Stmt_list());
        } else {
            // ε (epsilon)
            node.addChild(new TreeNode("ε"));
        }
        
        return node;
    }

    // Stmt -> id = math_expr ; | IF ( logic_expr ) Stmt | WHILE ( logic_expr ) { Stmt_list }
    Stmt() {
        const node = new TreeNode("Stmt");
        const token = this.peek();

        if (token.type === TokenType.IDENTIFIER) {
            const idToken = this.match(TokenType.IDENTIFIER);
            node.addChild(new TreeNode("Identifier", idToken.value));
            this.match(TokenType.SYMBOL, '=');
            node.addChild(new TreeNode("Symbol", "="));
            node.addChild(this.math_expr());
            this.match(TokenType.SYMBOL, ';');
            node.addChild(new TreeNode("Symbol", ";"));
        } else if (token.type === TokenType.KEYWORD && token.value.toUpperCase() === 'IF') {
            this.match(TokenType.KEYWORD, 'IF');
            node.addChild(new TreeNode("Keyword", "IF"));
            this.match(TokenType.SYMBOL, '(');
            node.addChild(new TreeNode("Symbol", "("));
            node.addChild(this.logic_expr());
            this.match(TokenType.SYMBOL, ')');
            node.addChild(new TreeNode("Symbol", ")"));
            node.addChild(this.Stmt());
        } else if (token.type === TokenType.KEYWORD && token.value.toUpperCase() === 'WHILE') {
            this.match(TokenType.KEYWORD, 'WHILE');
            node.addChild(new TreeNode("Keyword", "WHILE"));
            this.match(TokenType.SYMBOL, '(');
            node.addChild(new TreeNode("Symbol", "("));
            node.addChild(this.logic_expr());
            this.match(TokenType.SYMBOL, ')');
            node.addChild(new TreeNode("Symbol", ")"));
            this.match(TokenType.SYMBOL, '{');
            node.addChild(new TreeNode("Symbol", "{"));
            node.addChild(this.Stmt_list());
            this.match(TokenType.SYMBOL, '}');
            node.addChild(new TreeNode("Symbol", "}"));
        } else {
            this.error(`Invalid statement starting with '${token.value}'`);
        }

        return node;
    }

    // math_expr -> term math_expr_prime
    math_expr() {
        const node = new TreeNode("math_expr");
        node.addChild(this.term());
        node.addChild(this.math_expr_prime());
        return node;
    }

    // math_expr_prime -> + term math_expr_prime | - term math_expr_prime | ε
    math_expr_prime() {
        const node = new TreeNode("math_expr'");
        const token = this.peek();
        if (token.type === TokenType.OPERATOR && (token.value === '+' || token.value === '-')) {
            const opToken = this.advance();
            node.addChild(new TreeNode("Operator", opToken.value));
            node.addChild(this.term());
            node.addChild(this.math_expr_prime());
        } else {
            node.addChild(new TreeNode("ε"));
        }
        return node;
    }

    // term -> factor term_prime
    term() {
        const node = new TreeNode("term");
        node.addChild(this.factor());
        node.addChild(this.term_prime());
        return node;
    }

    // term_prime -> * factor term_prime | / factor term_prime | ε
    term_prime() {
        const node = new TreeNode("term'");
        const token = this.peek();
        if (token.type === TokenType.OPERATOR && (token.value === '*' || token.value === '/')) {
            const opToken = this.advance();
            node.addChild(new TreeNode("Operator", opToken.value));
            node.addChild(this.factor());
            node.addChild(this.term_prime());
        } else {
            node.addChild(new TreeNode("ε"));
        }
        return node;
    }

    // factor -> number | id | ( math_expr )
    factor() {
        const node = new TreeNode("factor");
        const token = this.peek();
        if (token.type === TokenType.NUMBER) {
            const numToken = this.match(TokenType.NUMBER);
            node.addChild(new TreeNode("Number", numToken.value));
        } else if (token.type === TokenType.IDENTIFIER) {
            const idToken = this.match(TokenType.IDENTIFIER);
            node.addChild(new TreeNode("Identifier", idToken.value));
        } else if (token.type === TokenType.SYMBOL && token.value === '(') {
            this.match(TokenType.SYMBOL, '(');
            node.addChild(new TreeNode("Symbol", "("));
            node.addChild(this.math_expr());
            this.match(TokenType.SYMBOL, ')');
            node.addChild(new TreeNode("Symbol", ")"));
        } else {
            this.error(`Invalid factor: expected number, identifier, or '(' but found '${token.value}'`);
        }
        return node;
    }

    // logic_expr -> math_expr relop math_expr
    logic_expr() {
        const node = new TreeNode("logic_expr");
        node.addChild(this.math_expr());
        node.addChild(this.relop());
        node.addChild(this.math_expr());
        return node;
    }

    // relop -> > | >= | < | <= | == | !=
    relop() {
        const node = new TreeNode("relop");
        const token = this.peek();
        if (token.type === TokenType.RELOP) {
            const relToken = this.match(TokenType.RELOP);
            node.addChild(new TreeNode("Relop", relToken.value));
        } else {
            this.error(`Invalid relational operator: found '${token.value}'`);
        }
        return node;
    }
}
