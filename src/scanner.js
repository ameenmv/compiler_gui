// src/scanner.js

// Token Types based on the slides
export const TokenType = {
    IDENTIFIER: 'Identifier',
    NUMBER: 'Number',
    KEYWORD: 'Keyword',
    OPERATOR: 'Operator',
    RELOP: 'Relational Operator',
    SYMBOL: 'Symbol',
    EOF: 'EOF',
    UNKNOWN: 'Unknown'
};

const Keywords = new Set(['if', 'else', 'while', 'for', 'return', 'int', 'float', 'void', 'do', 'begin', 'end', 'then']);

export class Scanner {
    constructor(input) {
        this.input = input;
        this.position = 0;
        this.line = 1;
        this.column = 1;
        this.tokens = [];
    }

    scan() {
        this.tokens = [];
        this.position = 0;
        this.line = 1;
        this.column = 1;

        while (this.position < this.input.length) {
            this.skipWhitespace();
            if (this.position >= this.input.length) break;

            const char = this.peek();

            if (this.isAlpha(char)) {
                this.tokens.push(this.scanIdentifierOrKeyword());
            } else if (this.isDigit(char)) {
                this.tokens.push(this.scanNumber());
            } else if (this.isOperator(char)) {
                this.tokens.push(this.scanOperator());
            } else if (this.isRelopStart(char) || char === '=') {
                this.tokens.push(this.scanRelopOrAssign());
            } else if (this.isSymbol(char)) {
                this.tokens.push(this.scanSymbol());
            } else {
                // Unknown character
                this.tokens.push(this.createToken(TokenType.UNKNOWN, char));
                this.advance();
            }
        }

        this.tokens.push(this.createToken(TokenType.EOF, 'EOF'));
        return this.tokens;
    }

    peek() {
        return this.input[this.position];
    }

    peekNext() {
        if (this.position + 1 >= this.input.length) return null;
        return this.input[this.position + 1];
    }

    advance() {
        const char = this.input[this.position];
        if (char === '\n') {
            this.line++;
            this.column = 1;
        } else {
            this.column++;
        }
        this.position++;
        return char;
    }

    skipWhitespace() {
        while (this.position < this.input.length) {
            const char = this.peek();
            if (char === ' ' || char === '\t' || char === '\n' || char === '\r') {
                this.advance();
            } else {
                break;
            }
        }
    }

    isAlpha(char) {
        return (char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z') || char === '_';
    }

    isDigit(char) {
        return char >= '0' && char <= '9';
    }

    isOperator(char) {
        return ['+', '-', '*', '/'].includes(char);
    }

    isRelopStart(char) {
        return ['<', '>', '!'].includes(char);
    }

    isSymbol(char) {
        return ['{', '}', '(', ')', ';', ','].includes(char);
    }

    createToken(type, value, startLine = this.line, startCol = this.column) {
        return {
            type,
            value,
            line: startLine,
            column: startCol
        };
    }

    scanIdentifierOrKeyword() {
        const startLine = this.line;
        const startCol = this.column;
        let value = '';

        while (this.position < this.input.length && (this.isAlpha(this.peek()) || this.isDigit(this.peek()))) {
            value += this.advance();
        }

        const type = Keywords.has(value.toLowerCase()) ? TokenType.KEYWORD : TokenType.IDENTIFIER;
        // In the slides, IF, WHILE are uppercase in grammar but conventionally languages use lowercase. 
        // We will make keywords case-insensitive for keyword check, but store actual value.
        // Or if the language strictly uses uppercase like IF, WHILE:
        if (value === 'IF' || value === 'WHILE') {
            return this.createToken(TokenType.KEYWORD, value, startLine, startCol);
        }

        return this.createToken(type, value, startLine, startCol);
    }

    scanNumber() {
        const startLine = this.line;
        const startCol = this.column;
        let value = '';

        while (this.position < this.input.length && this.isDigit(this.peek())) {
            value += this.advance();
        }

        // Handle floating point (optional based on slides "Unsigned Numbers")
        if (this.position < this.input.length && this.peek() === '.') {
            value += this.advance();
            while (this.position < this.input.length && this.isDigit(this.peek())) {
                value += this.advance();
            }
            // Scientific notation optional `( E (+|-)? digit+ )?`
            if (this.position < this.input.length && (this.peek() === 'E' || this.peek() === 'e')) {
                value += this.advance();
                if (this.position < this.input.length && (this.peek() === '+' || this.peek() === '-')) {
                    value += this.advance();
                }
                while (this.position < this.input.length && this.isDigit(this.peek())) {
                    value += this.advance();
                }
            }
        }

        return this.createToken(TokenType.NUMBER, value, startLine, startCol);
    }

    scanOperator() {
        const startLine = this.line;
        const startCol = this.column;
        const value = this.advance();
        return this.createToken(TokenType.OPERATOR, value, startLine, startCol);
    }

    scanRelopOrAssign() {
        const startLine = this.line;
        const startCol = this.column;
        const char = this.advance();
        
        if (char === '=') {
            if (this.position < this.input.length && this.peek() === '=') {
                this.advance();
                return this.createToken(TokenType.RELOP, '==', startLine, startCol);
            }
            // Not ==, it's just = (Assignment, which can be Operator or Symbol depending on classification)
            // Let's classify '=' as Symbol or Operator. Slides treat '=' as assignment operator. Let's call it Symbol for assignment.
            return this.createToken(TokenType.SYMBOL, '=', startLine, startCol);
        } else if (char === '<') {
            if (this.position < this.input.length && this.peek() === '=') {
                this.advance();
                return this.createToken(TokenType.RELOP, '<=', startLine, startCol);
            }
            return this.createToken(TokenType.RELOP, '<', startLine, startCol);
        } else if (char === '>') {
            if (this.position < this.input.length && this.peek() === '=') {
                this.advance();
                return this.createToken(TokenType.RELOP, '>=', startLine, startCol);
            }
            return this.createToken(TokenType.RELOP, '>', startLine, startCol);
        } else if (char === '!') {
            if (this.position < this.input.length && this.peek() === '=') {
                this.advance();
                return this.createToken(TokenType.RELOP, '!=', startLine, startCol);
            }
            return this.createToken(TokenType.UNKNOWN, '!', startLine, startCol);
        }
    }

    scanSymbol() {
        const startLine = this.line;
        const startCol = this.column;
        const value = this.advance();
        return this.createToken(TokenType.SYMBOL, value, startLine, startCol);
    }
}
