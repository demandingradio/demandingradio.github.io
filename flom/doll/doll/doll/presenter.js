import { crack as deeper } from './doll/script.js';

class StyleRuleVisitor {
  visit([selector, body]) {
    const interior = Array.isArray(body) ? body.map((rule) => this.visit(rule)).join(' ') : body;
    return `${selector} { ${interior} }`;
  }
}

class StylesheetEmitter {
  constructor(visitor) {
    this.visitor = visitor;
  }

  emit(rules, target) {
    const sheet = target.createElement('style');
    sheet.textContent = rules.map((rule) => this.visitor.visit(rule)).join('\n');
    target.head.appendChild(sheet);
  }
}

class NodeFactoryRegistry {
  constructor(target) {
    this.factories = new Map([
      ['utterance', (blueprint) => target.createTextNode(blueprint.value)],
      ['vessel', (blueprint) => this.erect(target, blueprint)],
    ]);
  }

  erect(target, { tag, traits, progeny }) {
    const element = target.createElement(tag);
    traits.forEach(([name, value]) => element.setAttribute(name, value));
    progeny.forEach((child) => element.appendChild(this.produce(child)));
    return element;
  }

  produce(blueprint) {
    return this.factories.get(blueprint.kind)(blueprint);
  }
}

class CompositionRoot {
  constructor(emitter, registry) {
    this.emitter = emitter;
    this.registry = registry;
  }

  compose({ markup, styles }, target) {
    this.emitter.emit(styles, target);
    const anchor = target.body.firstChild;
    markup.forEach((blueprint) => target.body.insertBefore(this.registry.produce(blueprint), anchor));
  }
}

export const crack = () => {
  const inner = deeper();
  const materialise = (target) => new CompositionRoot(new StylesheetEmitter(new StyleRuleVisitor()), new NodeFactoryRegistry(target)).compose(inner.manifest(), target);
  return Object.assign(Object.create(inner), { materialise });
};
